import bpy
import bmesh
import math
import sys
from mathutils import Vector

# Usage: blender -b --python rig_clay_dino.py -- <input.glb> <output.glb> [biped|quad|tank]
argv = sys.argv
args = argv[argv.index("--") + 1:] if "--" in argv else []
if len(args) < 2:
    raise SystemExit("Need <input.glb> <output.glb> [biped|quad|tank]")
src_glb, dst_glb = args[0], args[1]
rig_mode = args[2] if len(args) > 2 else "biped"

# 1. Clean scene & import GLB
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src_glb)

meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
if not meshes:
    raise SystemExit("No mesh found in GLB!")

# Join all meshes if multiple
bpy.ops.object.select_all(action='DESELECT')
for m in meshes:
    m.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1:
    bpy.ops.object.join()
mesh_obj = bpy.context.view_layer.objects.active
mesh_obj.name = "ClayDino"

# Apply transforms so mesh is in clean world coordinates (Z = up, -Y = front, +Y = tail)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

# Light decimate for smooth mobile 60fps & smaller GLB (preserves UVs & textures!)
if len(mesh_obj.data.polygons) > 18000:
    dec = mesh_obj.modifiers.new(name="Decimate", type='DECIMATE')
    dec.ratio = 15000.0 / len(mesh_obj.data.polygons)
    bpy.ops.object.modifier_apply(modifier=dec.name)

# Clean duplicate vertices
bm = bmesh.new()
bm.from_mesh(mesh_obj.data)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.001)
bm.to_mesh(mesh_obj.data)
bm.free()

# Measure bounding box
verts_w = [mesh_obj.matrix_world @ v.co for v in mesh_obj.data.vertices]
min_x = min(v.x for v in verts_w); max_x = max(v.x for v in verts_w)
min_y = min(v.y for v in verts_w); max_y = max(v.y for v in verts_w)
min_z = min(v.z for v in verts_w); max_z = max(v.z for v in verts_w)
W = max_x - min_x; D = max_y - min_y; H = max_z - min_z
cx = (min_x + max_x) * 0.5
cy = (min_y + max_y) * 0.5
print(f"Mesh bounds X:[{min_x:.3f},{max_x:.3f}] Y:[{min_y:.3f},{max_y:.3f}] Z:[{min_z:.3f},{max_z:.3f}]")

# Center horizontally and put feet at Z = 0
for v in mesh_obj.data.vertices:
    v.co.x -= cx
    v.co.y -= cy
    v.co.z -= min_z
mesh_obj.data.update()
min_y -= cy; max_y -= cy; min_z = 0.0; max_z = H

# 2. Build cute bipedal baby dinosaur Armature (Z = up, -Y = front, +Y = tail)
arm_data = bpy.data.armatures.new("DinoArmature")
arm_obj = bpy.data.objects.new("Armature", arm_data)
bpy.context.collection.objects.link(arm_obj)
bpy.context.view_layer.objects.active = arm_obj
bpy.ops.object.mode_set(mode='EDIT')

def add_bone(name, head, tail, parent=None):
    b = arm_data.edit_bones.new(name)
    b.head = Vector(head)
    b.tail = Vector(tail)
    if parent:
        b.parent = parent
    return b

b_root  = add_bone("root",  (0, 0, H*0.02), (0, 0, H*0.18))
b_hips  = add_bone("hips",  (0, D*0.02, H*0.34), (0, -D*0.02, H*0.48), b_root)
b_spine = add_bone("spine", (0, -D*0.02, H*0.48), (0, -D*0.06, H*0.64), b_hips)
b_head  = add_bone("head",  (0, -D*0.06, H*0.64), (0, -D*0.24, H*0.86), b_spine)
b_tail1 = add_bone("tail1", (0, D*0.08, H*0.30), (0, D*0.28, H*0.26), b_hips)
b_tail2 = add_bone("tail2", (0, D*0.28, H*0.26), (0, D*0.46, H*0.32), b_tail1)
b_legL  = add_bone("legL",  (W*0.20, D*0.02, H*0.30), (W*0.20, -D*0.02, H*0.04), b_hips)
b_legR  = add_bone("legR",  (-W*0.20, D*0.02, H*0.30), (-W*0.20, -D*0.02, H*0.04), b_hips)
b_armL  = add_bone("armL",  (W*0.24, -D*0.08, H*0.48), (W*0.20, -D*0.26, H*0.40), b_spine)
b_armR  = add_bone("armR",  (-W*0.24, -D*0.08, H*0.48), (-W*0.20, -D*0.26, H*0.40), b_spine)

# Save bone midpoints & segments for reliable smooth skinning
bone_segs = {}
for eb in arm_data.edit_bones:
    if eb.name != "root":
        bone_segs[eb.name] = (eb.head.copy(), eb.tail.copy())

bpy.ops.object.mode_set(mode='OBJECT')

# 3. Parent & assign smooth organic weights (automatic heat + guaranteed fallback)
mesh_obj.parent = arm_obj
mod = mesh_obj.modifiers.new(name="Armature", type='ARMATURE')
mod.object = arm_obj

# Create vertex groups
vgs = {name: mesh_obj.vertex_groups.new(name=name) for name in bone_segs}

def dist_to_seg(p, a, b):
    ab = b - a
    l2 = ab.length_squared
    if l2 < 1e-8:
        return (p - a).length
    t = max(0.0, min(1.0, (p - a).dot(ab) / l2))
    return (p - (a + ab * t)).length

# 얼굴 100% 강체 고정(찌그러짐 0%) + 엉덩이·다리·꼬리 경계만 부드럽게 페더링!
for v in mesh_obj.data.vertices:
    p = v.co
    if rig_mode == "tank":
        vgs["hips"].add([v.index], 1.0, 'REPLACE')
        continue
    if p.z >= H * 0.52:
        vgs["head"].add([v.index], 1.0, 'REPLACE')
    elif p.y > D * 0.10 and p.z < H * 0.52:
        # 꼬리: 몸통(spine) → tail1 → tail2 부드러운 그라데이션 블렌드
        t_tail = max(0.0, min(1.0, (p.y - D * 0.10) / (D * 0.18)))
        if p.y > D * 0.28:
            t2 = max(0.0, min(1.0, (p.y - D * 0.28) / (D * 0.14)))
            vgs["tail1"].add([v.index], 1.0 - t2, 'REPLACE')
            vgs["tail2"].add([v.index], t2, 'REPLACE')
        else:
            vgs["spine"].add([v.index], 1.0 - t_tail, 'REPLACE')
            vgs["tail1"].add([v.index], t_tail, 'REPLACE')
    elif p.z < H * 0.30:
        # 다리: 발목~엉덩이 경계(H*0.20~0.30) 부드러운 블렌드로 꺾임 없이 자연스럽게!
        leg_bn = "legL" if p.x >= 0.0 else "legR"
        t_leg = max(0.0, min(1.0, (H * 0.30 - p.z) / (H * 0.10)))
        if t_leg > 0.01: vgs[leg_bn].add([v.index], t_leg, 'REPLACE')
        if t_leg < 0.99: vgs["spine"].add([v.index], 1.0 - t_leg, 'REPLACE')
    else:
        vgs["spine"].add([v.index], 1.0, 'REPLACE')

# 4. Create 4 silky-smooth 60fps skeletal animations (Idle, Run, Attack, Jump)
bpy.context.view_layer.objects.active = arm_obj
bpy.ops.object.mode_set(mode='POSE')
for pb in arm_obj.pose.bones:
    pb.rotation_mode = 'XYZ'

def reset_pose():
    for pb in arm_obj.pose.bones:
        pb.location = (0, 0, 0)
        pb.rotation_euler = (0, 0, 0)

def key_all(frame):
    for pb in arm_obj.pose.bones:
        pb.keyframe_insert(data_path="location", frame=frame)
        pb.keyframe_insert(data_path="rotation_euler", frame=frame)

def make_action(name, build_fn):
    act = bpy.data.actions.new(name=name)
    if not arm_obj.animation_data:
        arm_obj.animation_data_create()
    arm_obj.animation_data.action = act
    reset_pose()
    build_fn()
    track = arm_obj.animation_data.nla_tracks.new()
    track.name = name
    track.strips.new(name, int(act.frame_range[0]), act)
    arm_obj.animation_data.action = None

pb = arm_obj.pose.bones
is_quad = (rig_mode == "quad")
is_tank = (rig_mode == "tank")

def anim_idle():
    for f, s in [(1, 0.0), (16, 1.0), (31, 0.0), (46, -1.0), (61, 0.0)]:
        reset_pose()
        pb["hips"].location.z = s * H * (0.012 if is_tank else 0.018)
        pb["spine"].rotation_euler.x = s * (0.03 if is_tank else 0.06)
        pb["head"].rotation_euler.x = -s * 0.05
        if not is_tank:
            pb["tail1"].rotation_euler.z = s * 0.16
            pb["tail2"].rotation_euler.z = s * 0.22
            pb["armL"].rotation_euler.x = s * 0.08
            pb["armR"].rotation_euler.x = s * 0.08
        key_all(f)

def anim_run():
    # 24프레임 연속 사인파 자연 걷기: 발걸음·바운스·몸 흔들림·꼬리 지연(90도 위상차)까지 부드럽게!
    total = 24
    for f in range(1, total + 2):
        ph = ((f - 1) / float(total)) * math.pi * 2.0
        s1 = math.sin(ph)
        c1 = math.cos(ph)
        hop = (1.0 - math.cos(ph * 2.0)) * 0.5  # 부드러운 이중 바운스 (0..1)
        reset_pose()
        pb["hips"].location.z = hop * H * (0.015 if is_tank else 0.055)
        pb["hips"].rotation_euler.y = s1 * (0.02 if is_tank else 0.055)   # 아장아장 좌우 체중이동
        pb["hips"].rotation_euler.z = -s1 * (0.01 if is_tank else 0.045)  # 자연스러운 골반 회전
        pb["spine"].rotation_euler.x = (0.03 if is_tank else 0.07) + hop * 0.03
        pb["head"].rotation_euler.x = -(0.02 + hop * 0.025)               # 머리는 수평 유지!
        if not is_tank:
            pb["legL"].rotation_euler.x = s1 * 0.34
            pb["legR"].rotation_euler.x = -s1 * 0.34
            pb["tail1"].rotation_euler.z = s1 * 0.18
            pb["tail2"].rotation_euler.z = math.sin(ph - 0.85) * 0.24     # 꼬리 끝 지연 팔로우쓰루!
        key_all(f)

def anim_attack():
    reset_pose(); key_all(1)
    reset_pose()
    pb["hips"].location.z = H * 0.05
    pb["spine"].rotation_euler.x = -0.26
    pb["head"].rotation_euler.x = -0.22
    if not is_tank:
        pb["armL"].rotation_euler.x = -0.55
        pb["armR"].rotation_euler.x = -0.55
        pb["tail1"].rotation_euler.x = 0.22
    key_all(7)
    reset_pose()
    pb["hips"].location.y = -D * 0.09
    pb["spine"].rotation_euler.x = 0.42
    pb["head"].rotation_euler.x = 0.25
    if not is_tank:
        pb["armL"].rotation_euler.x = 0.65
        pb["armR"].rotation_euler.x = 0.65
        pb["tail1"].rotation_euler.x = -0.25
    key_all(14)
    reset_pose(); key_all(24)

def anim_jump():
    reset_pose(); key_all(1)
    reset_pose(); pb["hips"].location.z = -H * 0.06; pb["legL"].rotation_euler.x = 0.28; pb["legR"].rotation_euler.x = 0.28; key_all(5)
    reset_pose(); pb["hips"].location.z = H * 0.20; pb["legL"].rotation_euler.x = -0.42; pb["legR"].rotation_euler.x = -0.42; key_all(13)
    reset_pose(); key_all(22)

make_action("Dino_Idle", anim_idle)
make_action("Dino_Run", anim_run)
make_action("Dino_Attack", anim_attack)
make_action("Dino_Jump", anim_jump)

bpy.ops.object.mode_set(mode='OBJECT')

# 5. Export rigged & animated GLB
bpy.ops.export_scene.gltf(
    filepath=dst_glb,
    export_format='GLB',
    export_animations=True,
    export_nla_strips=True,
    export_force_sampling=True
)
print("EXPORTED RIGGED GLB OK:", dst_glb)
