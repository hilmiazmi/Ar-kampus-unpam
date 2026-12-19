import bpy
import os
from mathutils import Vector

ROOT = os.path.dirname(os.path.abspath(__file__))
BLEND = os.path.join(ROOT, "falcon_textured.blend")
OUT = os.path.join(ROOT, "falcon_preview.png")

bpy.ops.wm.open_mainfile(filepath=BLEND)
scene = bpy.context.scene
obj = max((o for o in bpy.data.objects if o.type == "MESH"), key=lambda o: len(o.data.vertices))

corners = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
target = sum(corners, Vector()) / len(corners)
radius = max((c - target).length for c in corners)

cam_data = bpy.data.cameras.new("preview_cam")
cam = bpy.data.objects.new("preview_cam", cam_data)
scene.collection.objects.link(cam)
cam.location = target + Vector((radius * 2.2, -radius * 3.2, radius * 1.8))
cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
cam_data.lens = 60
scene.camera = cam

light_data = bpy.data.lights.new("preview_key", type="AREA")
light_data.energy = 600
light_data.shape = "DISK"
light_data.size = radius * 4
light = bpy.data.objects.new("preview_key", light_data)
scene.collection.objects.link(light)
light.location = target + Vector((radius * 2, -radius * 2, radius * 3))
light.rotation_euler = (target - light.location).to_track_quat("-Z", "Y").to_euler()

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 16
scene.render.resolution_x = 640
scene.render.resolution_y = 640
scene.render.resolution_percentage = 100
scene.render.filepath = OUT
scene.render.image_settings.file_format = "PNG"

bpy.ops.render.render(write_still=True)
print("RENDERED " + OUT)
