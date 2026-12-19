bl_info = {
    "name": "AI Texture Layers",
    "author": "OpenCode",
    "version": (0, 1, 0),
    "blender": (4, 0, 0),
    "location": "View3D > Sidebar > AI Texture",
    "description": "Generate AI texture layers from a prompt + reference image and stack them on a 3D model",
    "category": "Material",
}

import bpy
import os
import json
import time
import math
import base64
import hashlib
import random
import urllib.request
import urllib.error

from bpy.props import (
    StringProperty, BoolProperty, FloatProperty, IntProperty,
    EnumProperty, CollectionProperty, PointerProperty,
)
from bpy.types import Operator, Panel, PropertyGroup, AddonPreferences


# ---------------------------------------------------------------------------
# Preferences / helpers
# ---------------------------------------------------------------------------

class _DefaultPrefs:
    """Dipakai saat addon dijalankan sebagai script mandiri (bukan lewat Preferences)."""
    ait_provider = "MOCK"
    ait_api_key = ""
    ait_model = "black-forest-labs/flux-kontext-pro"
    ait_upscale_model = "nightmareai/real-esrgan"
    ait_size = "1024"
    ait_timeout = 180
    ait_output_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "outputs")


def get_prefs(context):
    for addon in context.preferences.addons:
        prefs = addon.preferences
        if prefs is not None and hasattr(prefs, "ait_provider"):
            return prefs
    return _DefaultPrefs()


def output_dir():
    prefs = get_prefs(bpy.context) if bpy.context else None
    if prefs and prefs.ait_output_dir:
        path = bpy.path.abspath(prefs.ait_output_dir)
    else:
        path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "outputs")
    os.makedirs(path, exist_ok=True)
    return path


def _changed(self, context):
    try:
        rebuild_material(context.scene)
    except Exception:
        pass


# ---------------------------------------------------------------------------
# Property groups
# ---------------------------------------------------------------------------

class AITRef(PropertyGroup):
    path: StringProperty(subtype="FILE_PATH")


class AITLayer(PropertyGroup):
    name: StringProperty(default="Generated Image")
    image_name: StringProperty(default="")
    mask_name: StringProperty(default="")
    visible: BoolProperty(default=True, update=_changed)
    opacity: FloatProperty(default=1.0, min=0.0, max=1.0, update=_changed)
    blend: EnumProperty(
        items=[
            ("MIX", "Mix", ""),
            ("MULTIPLY", "Multiply", ""),
            ("ADD", "Add", ""),
            ("SCREEN", "Screen", ""),
            ("OVERLAY", "Overlay", ""),
        ],
        default="MIX",
        update=_changed,
    )
    saturation: FloatProperty(default=0.0, min=-100.0, max=100.0, update=_changed)
    lightness: FloatProperty(default=0.0, min=-100.0, max=100.0, update=_changed)


class AITScene(PropertyGroup):
    prompt: StringProperty(default="", description="Texture description / prompt")
    refs: CollectionProperty(type=AITRef)
    ref_index: IntProperty(default=0)
    layers: CollectionProperty(type=AITLayer)
    layer_index: IntProperty(default=0)
    mode: EnumProperty(
        items=[("SINGLE", "Single", "One generated image"), ("MULTIVIEW", "Multiview", "Four consistent views")],
        default="SINGLE",
    )
    visible: BoolProperty(default=True, description="Make the generated layer visible")
    upscale: BoolProperty(default=False, description="Upscale the generated image")
    status: StringProperty(default="")

    def active_layer(self):
        if 0 <= self.layer_index < len(self.layers):
            return self.layers[self.layer_index]
        return None


class AITPreferences(AddonPreferences):
    bl_idname = __name__

    ait_provider: EnumProperty(
        name="AI provider",
        items=[
            ("MOCK", "Mock (offline test)", "No API key needed - procedural placeholder texture"),
            ("REPLICATE", "Replicate", "Cloud GPU - https://replicate.com"),
            ("FAL", "fal.ai", "Cloud GPU - https://fal.ai"),
        ],
        default="MOCK",
    )
    ait_api_key: StringProperty(name="API key", default="", subtype="PASSWORD")
    ait_model: StringProperty(name="Image model", default="black-forest-labs/flux-kontext-pro")
    ait_upscale_model: StringProperty(name="Upscale model", default="nightmareai/real-esrgan")
    ait_size: EnumProperty(
        name="Output size",
        items=[("512", "512 px", ""), ("1024", "1024 px", ""), ("2048", "2048 px", "")],
        default="1024",
    )
    ait_timeout: IntProperty(name="Timeout (s)", default=180, min=30, max=900)
    ait_output_dir: StringProperty(
        name="Output folder",
        default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "outputs"),
        subtype="DIR_PATH",
    )

    def draw(self, context):
        layout = self.layout
        layout.prop(self, "ait_provider")
        if self.ait_provider in {"REPLICATE", "FAL"}:
            layout.prop(self, "ait_api_key")
            layout.prop(self, "ait_model")
            layout.prop(self, "ait_upscale_model")
        layout.prop(self, "ait_size")
        layout.prop(self, "ait_timeout")
        layout.prop(self, "ait_output_dir")
        layout.label(text="Mode MOCK: token API tidak diperlukan, cocok untuk menguji pipeline layer.")


# ---------------------------------------------------------------------------
# Material node rebuild
# ---------------------------------------------------------------------------

def ensure_material(obj):
    mat = obj.active_material
    if mat is None:
        mat = bpy.data.materials.new("AI Texture")
        if obj.data.materials:
            obj.data.materials[0] = mat
        else:
            obj.data.materials.append(mat)
    mat.use_nodes = True
    return mat


def rebuild_material(scene):
    props = getattr(scene, "ait_props", scene)
    obj = bpy.context.view_layer.objects.active
    if obj is None or obj.type != "MESH":
        return
    mat = ensure_material(obj)
    nt = mat.node_tree

    for node in list(nt.nodes):
        if node.get("ait_node"):
            nt.nodes.remove(node)

    out = next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"), None)
    if out is None:
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        out.location = (700, 0)
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        bsdf.location = (400, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    base = nt.nodes.new("ShaderNodeRGB")
    base.location = (-1000, 0)
    base.outputs[0].default_value = (0.35, 0.35, 0.35, 1.0)
    base["ait_node"] = 1
    previous = base.outputs[0]

    for index, layer in enumerate(props.layers):
        img = bpy.data.images.get(layer.image_name)
        if img is None:
            continue
        y = 260 - index * 230

        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = img
        tex.location = (-700, y)
        tex["ait_node"] = 1

        hsv = nt.nodes.new("ShaderNodeHueSaturation")
        hsv.location = (-450, y)
        hsv["ait_node"] = 1
        hsv.inputs["Saturation"].default_value = 1.0 + layer.saturation / 100.0
        hsv.inputs["Value"].default_value = 1.0 + layer.lightness / 100.0
        nt.links.new(tex.outputs["Color"], hsv.inputs["Color"])

        value = nt.nodes.new("ShaderNodeValue")
        value.location = (-700, y - 130)
        value.outputs[0].default_value = layer.opacity if layer.visible else 0.0
        value["ait_node"] = 1
        factor = value.outputs[0]

        mask = bpy.data.images.get(layer.mask_name)
        if mask is not None:
            mtex = nt.nodes.new("ShaderNodeTexImage")
            mtex.image = mask
            mtex.location = (-950, y - 130)
            mtex["ait_node"] = 1
            bw = nt.nodes.new("ShaderNodeRGBToBW")
            bw.location = (-730, y - 130)
            bw["ait_node"] = 1
            mul = nt.nodes.new("ShaderNodeMath")
            mul.operation = "MULTIPLY"
            mul.location = (-510, y - 130)
            mul["ait_node"] = 1
            nt.links.new(mtex.outputs["Color"], bw.inputs[0])
            nt.links.new(bw.outputs[0], mul.inputs[0])
            nt.links.new(value.outputs[0], mul.inputs[1])
            factor = mul.outputs[0]

        mix = nt.nodes.new("ShaderNodeMixRGB")
        mix.blend_type = layer.blend
        mix.location = (-170, y)
        mix["ait_node"] = 1
        nt.links.new(previous, mix.inputs[1])
        nt.links.new(hsv.outputs["Color"], mix.inputs[2])
        nt.links.new(factor, mix.inputs[0])
        previous = mix.outputs[0]

    nt.links.new(previous, bsdf.inputs["Base Color"])


# ---------------------------------------------------------------------------
# Image creation helpers
# ---------------------------------------------------------------------------

def save_image(img, name):
    path = os.path.join(output_dir(), name)
    img.filepath_raw = path
    img.file_format = "PNG"
    img.save()
    return path


def create_mask(name, size):
    mask = bpy.data.images.new(name, width=size, height=size, alpha=False)
    mask.pixels.foreach_set([1.0] * (size * size * 4))
    mask.update()
    save_image(mask, name + ".png")
    return mask


def create_mock_image(prompt, name, size):
    img = bpy.data.images.new(name, width=size, height=size, alpha=True)
    seed = int(hashlib.md5(prompt.encode("utf-8")).hexdigest()[:8], 16)
    rnd = random.Random(seed)
    base = [rnd.random() * 0.7 + 0.15 for _ in range(3)]
    phase = seed % 100
    pixels = []
    for y in range(size):
        for x in range(size):
            wave = 0.5 + 0.5 * math.sin(x * 0.025 + phase) * math.cos(y * 0.021 + phase)
            grain = rnd.uniform(-0.03, 0.03)
            for c in range(3):
                pixels.append(min(1.0, max(0.0, base[c] * (0.65 + 0.7 * wave) + grain)))
            pixels.append(1.0)
    img.pixels.foreach_set(pixels)
    img.update()
    save_image(img, name + ".png")
    return img


def load_downloaded_image(url, name, headers=None):
    path = os.path.join(output_dir(), name + ".png")
    req = urllib.request.Request(url, headers=headers or {})
    with urllib.request.urlopen(req, timeout=180) as response, open(path, "wb") as handle:
        handle.write(response.read())
    return bpy.data.images.load(path, check_existing=True)


def request_json(url, payload, headers, timeout=60):
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return json.loads(response.read().decode("utf-8"))


def replicate_generate(prefs, prompt, refs, size):
    headers = {
        "Authorization": "Bearer " + prefs.ait_api_key,
        "Content-Type": "application/json",
        "Prefer": "wait",
    }
    payload = {"prompt": prompt, "output_format": "png", "aspect_ratio": "1:1"}
    if refs:
        path = refs[0]
        with open(path, "rb") as handle:
            encoded = base64.b64encode(handle.read()).decode("ascii")
        ext = os.path.splitext(path)[1].lower()
        mime = "image/jpeg" if ext in {".jpg", ".jpeg"} else "image/png"
        payload["input_image"] = "data:%s;base64,%s" % (mime, encoded)

    prediction = request_json(
        "https://api.replicate.com/v1/models/%s/predictions" % prefs.ait_model,
        {"input": payload},
        headers,
        prefs.ait_timeout,
    )
    deadline = time.time() + prefs.ait_timeout
    while time.time() < deadline:
        status = prediction.get("status")
        if status == "succeeded":
            return prediction.get("output")
        if status in {"failed", "canceled"}:
            raise RuntimeError(str(prediction.get("error", "generation failed")))
        url = prediction.get("urls", {}).get("get")
        if not url:
            url = "https://api.replicate.com/v1/predictions/" + prediction["id"]
        req = urllib.request.Request(url, headers={"Authorization": "Bearer " + prefs.ait_api_key})
        with urllib.request.urlopen(req, timeout=60) as response:
            prediction = json.loads(response.read().decode("utf-8"))
        time.sleep(1)
    raise TimeoutError("Replicate prediction timed out")


def fal_generate(prefs, prompt, refs, size):
    headers = {
        "Authorization": "Key " + prefs.ait_api_key,
        "Content-Type": "application/json",
    }
    payload = {"prompt": prompt, "image_size": "square_hub"}
    if refs:
        path = refs[0]
        with open(path, "rb") as handle:
            encoded = base64.b64encode(handle.read()).decode("ascii")
        ext = os.path.splitext(path)[1].lower()
        mime = "image/jpeg" if ext in {".jpg", ".jpeg"} else "image/png"
        payload["image_url"] = "data:%s;base64,%s" % (mime, encoded)

    model = prefs.ait_model if "/" in prefs.ait_model else "fal-ai/flux-kontext"
    submitted = request_json("https://queue.fal.run/" + model, payload, headers, 60)
    status_url = submitted.get("status_url") or (
        "https://queue.fal.run/%s/requests/%s/status" % (model, submitted.get("request_id", ""))
    )
    deadline = time.time() + prefs.ait_timeout
    while time.time() < deadline:
        req = urllib.request.Request(status_url, headers={"Authorization": "Key " + prefs.ait_api_key})
        with urllib.request.urlopen(req, timeout=60) as response:
            result = json.loads(response.read().decode("utf-8"))
        if result.get("status") == "COMPLETED":
            return result.get("output") or result
        if result.get("status") in {"FAILED", "CANCELLED"}:
            raise RuntimeError(str(result.get("error", "generation failed")))
        time.sleep(1)
    raise TimeoutError("fal.ai request timed out")


def extract_output(output):
    if isinstance(output, str):
        return output
    if isinstance(output, (list, tuple)) and output:
        first = output[0]
        if isinstance(first, str):
            return first
        if isinstance(first, dict):
            return first.get("url") or first.get("image") or first.get("output")
    if isinstance(output, dict):
        for key in ("image", "url", "output", "images"):
            if key in output:
                return extract_output(output[key])
    raise RuntimeError("Tidak bisa membaca hasil generate dari API")


# ---------------------------------------------------------------------------
# Operators
# ---------------------------------------------------------------------------

class AIT_OT_generate(Operator):
    bl_idname = "ait.generate"
    bl_label = "Generate image"
    bl_description = "Generate a texture layer from prompt + reference image"

    def execute(self, context):
        scene = context.scene.ait_props
        prefs = get_prefs(context)
        if prefs is None:
            self.report({"ERROR"}, "Addon preferences tidak ditemukan")
            return {"CANCELLED"}
        if not scene.prompt.strip():
            self.report({"WARNING"}, "Prompt masih kosong")
            return {"CANCELLED"}

        refs = [item.path for item in scene.refs if item.path and os.path.exists(item.path)]
        size = int(prefs.ait_size)
        prompts = [scene.prompt.strip()]
        if scene.mode == "MULTIVIEW":
            prompts = [
                "%s, %s view of the same creature, consistent design and colors" % (scene.prompt.strip(), view)
                for view in ("front", "back", "left side", "right side")
            ]

        try:
            for i, prompt in enumerate(prompts):
                suffix = "" if len(prompts) == 1 else "_%02d" % (i + 1)
                name = "AItex_%s%s" % (str(int(time.time()))[-6:], suffix)

                if prefs.ait_provider == "MOCK":
                    img = create_mock_image(prompt, name, size)
                elif prefs.ait_provider == "REPLICATE":
                    if not prefs.ait_api_key:
                        raise RuntimeError("Isi API key Replicate di addon preferences")
                    output = replicate_generate(prefs, prompt, refs, size)
                    img = load_downloaded_image(extract_output(output), name)
                elif prefs.ait_provider == "FAL":
                    if not prefs.ait_api_key:
                        raise RuntimeError("Isi API key fal.ai di addon preferences")
                    output = fal_generate(prefs, prompt, refs, size)
                    img = load_downloaded_image(extract_output(output), name)
                else:
                    raise RuntimeError("Provider tidak dikenal")

                layer = scene.layers.add()
                layer.name = "Layer %d - %s" % (len(scene.layers), prompt[:18])
                layer.image_name = img.name
                layer.mask_name = create_mask(name + "_mask", min(size, 1024)).name
                layer.visible = scene.visible
                layer.opacity = 1.0

            scene.layer_index = len(scene.layers) - 1
            scene.status = "%d layer dibuat" % len(prompts)
            rebuild_material(scene)
        except Exception as error:
            scene.status = "Error: %s" % error
            self.report({"ERROR"}, str(error))
            return {"CANCELLED"}
        return {"FINISHED"}


class AIT_OT_add_reference(Operator):
    bl_idname = "ait.add_reference"
    bl_label = "Add reference image"
    filter_glob: StringProperty(default="*.png;*.jpg;*.jpeg;*.webp", options={"HIDDEN"})
    filepath: StringProperty(subtype="FILE_PATH")

    def execute(self, context):
        if not os.path.exists(self.filepath):
            return {"CANCELLED"}
        props = context.scene.ait_props
        item = props.refs.add()
        item.path = self.filepath
        props.status = "Referensi ditambahkan: " + os.path.basename(self.filepath)
        return {"FINISHED"}

    def invoke(self, context, event):
        context.window_manager.fileselect_add(self)
        return {"RUNNING_MODAL"}


class AIT_OT_remove_reference(Operator):
    bl_idname = "ait.remove_reference"
    bl_label = "Remove reference"
    index: IntProperty(default=0)

    def execute(self, context):
        scene = context.scene.ait_props
        if 0 <= self.index < len(scene.refs):
            scene.refs.remove(self.index)
        return {"FINISHED"}


class AIT_OT_select_layer(Operator):
    bl_idname = "ait.select_layer"
    bl_label = "Select layer"
    index: IntProperty(default=0)

    def execute(self, context):
        context.scene.ait_props.layer_index = self.index
        return {"FINISHED"}


class AIT_OT_layer_remove(Operator):
    bl_idname = "ait.layer_remove"
    bl_label = "Delete layer"
    index: IntProperty(default=0)

    def execute(self, context):
        scene = context.scene.ait_props
        if 0 <= self.index < len(scene.layers):
            layer = scene.layers[self.index]
            for key in (layer.image_name, layer.mask_name):
                img = bpy.data.images.get(key)
                if img and img.users <= 1:
                    bpy.data.images.remove(img)
            scene.layers.remove(self.index)
            scene.layer_index = max(0, min(scene.layer_index, len(scene.layers) - 1))
            rebuild_material(scene)
        return {"FINISHED"}


class AIT_OT_layer_move(Operator):
    bl_idname = "ait.layer_move"
    bl_label = "Move layer"
    index: IntProperty(default=0)
    direction: IntProperty(default=1)

    def execute(self, context):
        scene = context.scene.ait_props
        target = self.index + self.direction
        if 0 <= self.index < len(scene.layers) and 0 <= target < len(scene.layers):
            # CollectionProperty has no move(); copy values then swap.
            a = scene.layers[self.index]
            b = scene.layers[target]
            keys = ("name", "image_name", "mask_name", "visible", "opacity", "blend", "saturation", "lightness")
            snapshot_a = {k: getattr(a, k) for k in keys}
            snapshot_b = {k: getattr(b, k) for k in keys}
            for k, v in snapshot_b.items():
                setattr(a, k, v)
            for k, v in snapshot_a.items():
                setattr(b, k, v)
            scene.layer_index = target
            rebuild_material(scene)
        return {"FINISHED"}


class AIT_OT_paint_mask(Operator):
    bl_idname = "ait.paint_mask"
    bl_label = "Paint layer mask"
    bl_description = "Enter Texture Paint mode with this layer's mask as canvas"
    index: IntProperty(default=0)

    def execute(self, context):
        scene = context.scene.ait_props
        if not (0 <= self.index < len(scene.layers)):
            return {"CANCELLED"}
        layer = scene.layers[self.index]
        mask = bpy.data.images.get(layer.mask_name)
        obj = context.view_layer.objects.active
        if mask is None or obj is None or obj.type != "MESH":
            self.report({"WARNING"}, "Mask atau objek tidak tersedia")
            return {"CANCELLED"}
        if obj.mode != "TEXTURE_PAINT":
            bpy.ops.object.mode_set(mode="TEXTURE_PAINT")
        context.scene.tool_settings.image_paint.canvas = mask
        scene.layer_index = self.index
        return {"FINISHED"}


class AIT_OT_save_texture(Operator):
    bl_idname = "ait.save_texture"
    bl_label = "Save layer PNG"
    index: IntProperty(default=0)

    def execute(self, context):
        scene = context.scene.ait_props
        if 0 <= self.index < len(scene.layers):
            img = bpy.data.images.get(scene.layers[self.index].image_name)
            if img:
                path = save_image(img, (scene.layers[self.index].name or "texture").replace(" ", "_") + ".png")
                scene.status = "Tersimpan: " + path
        return {"FINISHED"}


# ---------------------------------------------------------------------------
# UI
# ---------------------------------------------------------------------------

class AIT_PT_main(Panel):
    bl_label = "AI Texture"
    bl_idname = "AIT_PT_main"
    bl_space_type = "VIEW_3D"
    bl_region_type = "UI"
    bl_category = "AI Texture"

    def draw(self, context):
        scene = context.scene.ait_props
        layout = self.layout
        layer = scene.active_layer()

        box = layout.box()
        box.label(text="Generate", icon="IMAGE")
        row = box.row(align=True)
        row.prop(scene, "mode", expand=True)
        box.prop(scene, "prompt")
        box.label(text="Reference image (%d)" % len(scene.refs))
        for i, ref in enumerate(scene.refs):
            row = box.row(align=True)
            row.label(text=os.path.basename(ref.path), icon="IMAGE_DATA")
            op = row.operator("ait.remove_reference", text="", icon="X")
            op.index = i
        box.operator("ait.add_reference", text="Add reference image", icon="ADD")
        row = box.row(align=True)
        row.prop(scene, "visible", text="Visible", toggle=True)
        row.prop(scene, "upscale", text="Upscale", toggle=True)
        box.operator("ait.generate", text="Generate image", icon="PLAY")
        if scene.status:
            box.label(text=scene.status[:60])

        box = layout.box()
        box.label(text="Adjustments", icon="FLOW")
        if layer:
            image = bpy.data.images.get(layer.image_name)
            box.label(text=image.name if image else "-", icon="IMAGE_DATA")
            box.prop(layer, "saturation", text="Saturation")
            box.prop(layer, "lightness", text="Lightness")
            box.prop(layer, "opacity", slider=True, text="Opacity")
        else:
            box.label(text="Belum ada layer aktif")

        box = layout.box()
        box.label(text="Layers (%d)" % len(scene.layers), icon="STACK")
        for i, item in enumerate(scene.layers):
            row = box.row(align=True)
            icon = "HIDE_OFF" if item.visible else "HIDE_ON"
            row.prop(item, "visible", text="", icon=icon)
            op = row.operator("ait.select_layer", text=item.name, icon="DISCLOSURE_TRI_RIGHT" if i == scene.layer_index else "BLANK1")
            op.index = i
            op = row.operator("ait.layer_move", text="", icon="TRIA_UP")
            op.index, op.direction = i, 1
            op = row.operator("ait.layer_move", text="", icon="TRIA_DOWN")
            op.index, op.direction = i, -1
            op = row.operator("ait.layer_remove", text="", icon="TRASH")
            op.index = i
            if i == scene.layer_index:
                row = box.row(align=True)
                row.prop(item, "blend", text="")
                op = row.operator("ait.paint_mask", text="Paint mask", icon="BRUSH_DATA")
                op.index = i
                op = row.operator("ait.save_texture", text="", icon="EXPORT")
                op.index = i
        box.operator("ait.generate", text="New generated layer", icon="ADD")


# ---------------------------------------------------------------------------
# Registration
# ---------------------------------------------------------------------------

classes = [
    AITRef,
    AITLayer,
    AITScene,
    AITPreferences,
    AIT_OT_generate,
    AIT_OT_add_reference,
    AIT_OT_remove_reference,
    AIT_OT_select_layer,
    AIT_OT_layer_remove,
    AIT_OT_layer_move,
    AIT_OT_paint_mask,
    AIT_OT_save_texture,
    AIT_PT_main,
]


def register():
    for cls in classes:
        bpy.utils.register_class(cls)
    bpy.types.Scene.ait_props = PointerProperty(type=AITScene)


def unregister():
    del bpy.types.Scene.ait_props
    for cls in reversed(classes):
        bpy.utils.unregister_class(cls)


if __name__ == "__main__":
    register()
