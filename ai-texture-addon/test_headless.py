"""Verifikasi addon AI Texture Layers tanpa UI (Blender --background)."""
import bpy
import sys
import os
import json
import importlib.util

ROOT = os.path.dirname(os.path.abspath(__file__))
ADDON = os.path.join(ROOT, "ai_texture_layers.py")
MODEL = r"D:\HUNTING\BIRD\FOREST ZONE\model\Legendary\falcon.fbx"
BLEND = os.path.join(ROOT, "falcon_textured.blend")

spec = importlib.util.spec_from_file_location("ai_texture_layers", ADDON)
module = importlib.util.module_from_spec(spec)
sys.modules["ai_texture_layers"] = module
spec.loader.exec_module(module)
module.register()

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

bpy.ops.import_scene.fbx(filepath=MODEL)
obj = max((o for o in bpy.data.objects if o.type == "MESH"), key=lambda o: len(o.data.vertices))
bpy.ops.object.select_all(action="DESELECT")
obj.select_set(True)
bpy.context.view_layer.objects.active = obj

props = bpy.context.scene.ait_props
props.prompt = "orange baby dragon with golden scales"
props.mode = "SINGLE"
props.visible = True
result = bpy.ops.ait.generate()

report = {
    "op": str(result),
    "status": props.status,
    "layers": [
        {"name": layer.name, "image": layer.image_name, "mask": layer.mask_name}
        for layer in props.layers
    ],
    "material": obj.active_material.name if obj.active_material else None,
    "nodes": [
        node.bl_idname
        for node in obj.active_material.node_tree.nodes
        if node.get("ait_node")
    ] if obj.active_material else [],
    "uv": [uv.name for uv in obj.data.uv_layers],
}
print("TEST_RESULT " + json.dumps(report, ensure_ascii=False))

bpy.ops.wm.save_as_mainfile(filepath=BLEND)
print("SAVED " + BLEND)
