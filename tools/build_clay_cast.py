import bpy
import math
import os
import sys
from mathutils import Vector

out_dir = "c:/Users/BINI/Desktop/games/dino-hunter/assets/models"

def srgb(hex_str):
    h = hex_str.lstrip("#")
    r, g, b = int(h[0:2],16)/255.0, int(h[2:4],16)/255.0, int(h[4:6],16)/255.0
    # convert sRGB to linear for Blender Principled BSDF
    lin = lambda c: ((c+0.055)/1.055)**2.4 if c > 0.04045 else c/12.92
    return (lin(r), lin(g), lin(b), 1.0)

def clay_mat(name, hex_str, rough=0.78, glossy=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = srgb(hex_str)
    bsdf.inputs["Roughness"].default_value = 0.08 if glossy else rough
    bsdf.inputs["Metallic"].default_value = 0.0
    if not glossy:
        # Soft warm pastel bounce
        bsdf.inputs["Emission Color"].default_value = srgb(hex_str)
        bsdf.inputs["Emission Strength"].default_value = 0.14
    return m

def add_sphere(parts, loc, scale, mat, rot=(0,0,0), subdiv=2):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=1.0, location=loc)
    o = bpy.context.active_object
    o.scale = scale; o.rotation_euler = rot
    o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth = True
    if subdiv > 0:
        md = o.modifiers.new("Subd", "SUBSURF"); md.levels = subdiv; md.render_levels = subdiv
        bpy.ops.object.modifier_apply(modifier=md.name)
    parts.append(o); return o

def add_cone(parts, loc, scale, mat, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=1.0, depth=2.0, location=loc)
    o = bpy.context.active_object
    o.scale = scale; o.rotation_euler = rot
    o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth = True
    parts.append(o); return o

def add_cyl(parts, loc, scale, mat, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=1.0, depth=2.0, location=loc)
    o = bpy.context.active_object
    o.scale = scale; o.rotation_euler = rot
    o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth = True
    parts.append(o); return o

def add_face(parts, y_front, z_eye, x_sep, m_white, m_dark, m_blush):
    for s in (-1, 1):
        add_sphere(parts, (s*x_sep, y_front, z_eye), (0.14, 0.11, 0.16), m_white, subdiv=1)
        add_sphere(parts, (s*(x_sep+0.01), y_front-0.075, z_eye-0.01), (0.095, 0.07, 0.11), m_dark, subdiv=1)
        add_sphere(parts, (s*(x_sep-0.02), y_front-0.13, z_eye+0.045), (0.038, 0.03, 0.038), m_white, subdiv=0)
        add_sphere(parts, (s*(x_sep+0.09), y_front-0.02, z_eye-0.14), (0.10, 0.05, 0.06), m_blush, subdiv=1)

def build_and_rig(name, mode, main_hex, acc_hex, belly_hex="#fff4dc"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    m_main = clay_mat("Main", main_hex)
    m_acc  = clay_mat("Acc", acc_hex)
    m_bel  = clay_mat("Belly", belly_hex)
    m_wht  = clay_mat("White", "#ffffff", glossy=True)
    m_drk  = clay_mat("Dark", "#1a1210", glossy=True)
    m_blu  = clay_mat("Blush", "#ff9ea8")
    m_ivo  = clay_mat("Ivory", "#fffaf0")
    parts = []

    if mode == "tank":
        m_hull = clay_mat("Hull", "#7d93a8")
        m_tread = clay_mat("Tread", "#434c56")
        m_top = clay_mat("Top", "#ff6e63")
        m_can = clay_mat("Can", "#ffda5c")
        # Treads
        for s in (-1, 1):
            add_sphere(parts, (s*0.62, 0.0, 0.24), (0.20, 0.78, 0.24), m_tread, subdiv=1)
        # Cute rounded clay hull
        add_sphere(parts, (0, 0, 0.48), (0.64, 0.76, 0.34), m_hull, subdiv=2)
        # Red clay turret dome
        add_sphere(parts, (0, 0.06, 0.86), (0.44, 0.46, 0.32), m_top, subdiv=2)
        # Stubby yellow cannon pointing -Y (front)
        add_cyl(parts, (0, -0.56, 0.90), (0.12, 0.12, 0.42), m_can, rot=(math.pi/2, 0, 0))
        add_cyl(parts, (0, -0.96, 0.90), (0.15, 0.15, 0.08), m_can, rot=(math.pi/2, 0, 0))
        # Cute antenna & red flag
        add_cyl(parts, (-0.22, 0.28, 1.32), (0.02, 0.02, 0.32), m_tread)
        add_cone(parts, (-0.12, 0.28, 1.56), (0.14, 0.04, 0.10), m_top, rot=(0, math.pi/2, 0))
        add_face(parts, -0.68, 0.54, 0.25, m_wht, m_drk, m_blu)
    else:
        is_quad = (mode == "quad")
        # Chubby baby torso & cream tummy
        add_sphere(parts, (0, 0.0, 0.68 if not is_quad else 0.58), (0.48, 0.62 if is_quad else 0.50, 0.52 if not is_quad else 0.44), m_main, subdiv=2)
        add_sphere(parts, (0, -0.18, 0.56 if not is_quad else 0.44), (0.38, 0.40, 0.38), m_bel, subdiv=1)
        # Cute plump curved tail (+Y)
        add_sphere(parts, (0, 0.52, 0.46), (0.28, 0.36, 0.26), m_main, subdiv=1)
        add_cone(parts, (0, 0.88, 0.52), (0.20, 0.20, 0.34), m_main, rot=(-math.pi/2 + 0.28, 0, 0))
        # Big adorable baby head (-Y)
        hz = 1.18 if not is_quad else 0.86
        hy = -0.32 if not is_quad else -0.54
        add_sphere(parts, (0, hy, hz), (0.44, 0.44, 0.40), m_main, subdiv=2)
        add_sphere(parts, (0, hy-0.30, hz-0.08), (0.34, 0.30, 0.24), m_main, subdiv=1)
        add_sphere(parts, (0, hy-0.24, hz-0.24), (0.28, 0.26, 0.14), m_bel, subdiv=1)
        add_face(parts, hy-0.34, hz+0.10, 0.24, m_wht, m_drk, m_blu)

        # Legs & arms
        if is_quad:
            for sx in (-0.30, 0.30):
                for sy in (-0.32, 0.32):
                    add_sphere(parts, (sx, sy, 0.22), (0.16, 0.18, 0.24), m_main, subdiv=1)
                    add_sphere(parts, (sx, sy-0.08, 0.06), (0.15, 0.16, 0.08), m_ivo, subdiv=0)
        else:
            for sx in (-0.26, 0.26):
                add_sphere(parts, (sx, 0.02, 0.24), (0.18, 0.20, 0.26), m_main, subdiv=1)
                add_sphere(parts, (sx, -0.09, 0.07), (0.17, 0.18, 0.08), m_ivo, subdiv=0)
            for sx in (-0.42, 0.42):
                add_sphere(parts, (sx, -0.24, 0.68), (0.12, 0.20, 0.12), m_main, rot=(0.4, 0, sx*0.5), subdiv=1)

        # Signature clay species features!
        if name == "Triceratops":
            # Sunny orange scalloped frill + 3 ivory horns
            add_cyl(parts, (0, hy+0.18, hz+0.18), (0.58, 0.58, 0.09), m_acc, rot=(math.pi/2 - 0.3, 0, 0))
            for k in range(-3, 4):
                a = k * 0.38
                add_sphere(parts, (math.sin(a)*0.56, hy+0.14, hz+0.20+math.cos(a)*0.48), (0.12, 0.10, 0.12), m_acc, subdiv=1)
            for sx in (-0.20, 0.20):
                add_cone(parts, (sx, hy-0.36, hz+0.26), (0.07, 0.07, 0.24), m_ivo, rot=(1.15, 0, sx*-0.2))
            add_cone(parts, (0, hy-0.56, hz+0.04), (0.06, 0.06, 0.16), m_ivo, rot=(0.6, 0, 0))
        elif name == "Spino":
            # Coral-orange rounded fan sail along the back!
            for i in range(6):
                t = i / 5.0
                h_sail = 0.22 + math.sin(t * math.pi) * 0.34
                add_sphere(parts, (0, -0.14 + t*0.66, 0.92 + math.sin(t*math.pi)*0.18), (0.08, 0.13, h_sail), m_acc, subdiv=1)
        elif name == "Velociraptor":
            # Sunny yellow adorable head feather crest + back stripes!
            for i in range(4):
                add_sphere(parts, (0, hy+0.05+i*0.11, hz+0.40-i*0.05), (0.09, 0.12, 0.17), m_acc, rot=(-0.4, 0, 0), subdiv=1)

    # Join all sculpted clay parts into 1 mesh
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    mesh_obj = bpy.context.view_layer.objects.active
    mesh_obj.name = name + "_Mesh"
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Center and put feet at Z=0
    verts_w = [v.co for v in mesh_obj.data.vertices]
    min_x = min(v.x for v in verts_w); max_x = max(v.x for v in verts_w)
    min_y = min(v.y for v in verts_w); max_y = max(v.y for v in verts_w)
    min_z = min(v.z for v in verts_w); max_z = max(v.z for v in verts_w)
    W = max_x - min_x; D = max_y - min_y; H = max_z - min_z
    cx = (min_x + max_x)*0.5; cy = (min_y + max_y)*0.5
    for v in mesh_obj.data.vertices:
        v.co.x -= cx; v.co.y -= cy; v.co.z -= min_z
    mesh_obj.data.update()

    # Build 10-bone Armature + smooth skinning + 4 60fps NLA animations
    arm_data = bpy.data.armatures.new(name + "_Arm")
    arm_obj = bpy.data.objects.new("Armature", arm_data)
    bpy.context.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode='EDIT')

    def ab(bn, h, t, p=None):
        b = arm_data.edit_bones.new(bn); b.head = Vector(h); b.tail = Vector(t)
        if p: b.parent = p
        return b

    b_root  = ab("root",  (0, 0, H*0.02), (0, 0, H*0.18))
    b_hips  = ab("hips",  (0, D*0.02, H*0.34), (0, -D*0.02, H*0.48), b_root)
    b_spine = ab("spine", (0, -D*0.02, H*0.48), (0, -D*0.06, H*0.64), b_hips)
    b_head  = ab("head",  (0, -D*0.06, H*0.64), (0, -D*0.24, H*0.86), b_spine)
    b_tail1 = ab("tail1", (0, D*0.08, H*0.30), (0, D*0.28, H*0.26), b_hips)
    b_tail2 = ab("tail2", (0, D*0.28, H*0.26), (0, D*0.46, H*0.32), b_tail1)
    b_legL  = ab("legL",  (W*0.20, D*0.06, H*0.28), (W*0.20, D*0.02, H*0.04), b_hips)
    b_legR  = ab("legR",  (-W*0.20, D*0.06, H*0.28), (-W*0.20, D*0.02, H*0.04), b_hips)
    b_armL  = ab("armL",  (W*0.22, -D*0.12, H*0.42), (W*0.20, -D*0.26, H*0.12 if mode=="quad" else H*0.34), b_spine)
    b_armR  = ab("armR",  (-W*0.22, -D*0.12, H*0.42), (-W*0.20, -D*0.26, H*0.12 if mode=="quad" else H*0.34), b_spine)
    segs = {eb.name: (eb.head.copy(), eb.tail.copy()) for eb in arm_data.edit_bones if eb.name != "root"}
    bpy.ops.object.mode_set(mode='OBJECT')

    mesh_obj.parent = arm_obj
    mod = mesh_obj.modifiers.new("Armature", "ARMATURE"); mod.object = arm_obj
    vgs = {bn: mesh_obj.vertex_groups.new(name=bn) for bn in segs}

    def dseg(p, a, b):
        abv = b - a; l2 = abv.length_squared
        if l2 < 1e-8: return (p - a).length
        t = max(0.0, min(1.0, (p - a).dot(abv) / l2))
        return (p - (a + abv*t)).length

    for v in mesh_obj.data.vertices:
        p = v.co; ws = []
        for bn, (a, b) in segs.items():
            d = dseg(p, a, b)
            # 다리·팔 뼈대가 몸통/배/머리를 찢지 않도록 영역을 깔끔히 분리!
            if bn == "legL" and (p.x < 0.0 or p.z > H*0.30): d += H*1.8
            if bn == "legR" and (p.x > 0.0 or p.z > H*0.30): d += H*1.8
            if bn == "armL" and (p.x < 0.0 or p.z > H*0.58 or p.z < H*0.26): d += H*1.6
            if bn == "armR" and (p.x > 0.0 or p.z > H*0.58 or p.z < H*0.26): d += H*1.6
            if bn == "head" and p.z < H*0.56: d += H*1.2
            if bn in ("tail1","tail2") and p.y < D*0.08: d += D*1.4
            ws.append((bn, 1.0 / ((d + 0.03) ** 5.5)))
        ws.sort(key=lambda x: -x[1])
        top = ws[:2]; tot = sum(w for _, w in top)
        for bn, w in top: vgs[bn].add([v.index], w / tot, 'REPLACE')

    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode='POSE')
    pb = arm_obj.pose.bones
    for b in pb: b.rotation_mode = 'XYZ'
    is_quad = (mode == "quad"); is_tank = (mode == "tank")

    def rp():
        for b in pb: b.location = (0,0,0); b.rotation_euler = (0,0,0)
    def ka(f):
        for b in pb: b.keyframe_insert("location", frame=f); b.keyframe_insert("rotation_euler", frame=f)
    def mk(aname, fn):
        act = bpy.data.actions.new(aname)
        if not arm_obj.animation_data: arm_obj.animation_data_create()
        arm_obj.animation_data.action = act; rp(); fn()
        tr = arm_obj.animation_data.nla_tracks.new(); tr.name = aname
        tr.strips.new(aname, int(act.frame_range[0]), act); arm_obj.animation_data.action = None

    def f_idle():
        for f, s in [(1,0),(16,1),(31,0),(46,-1),(61,0)]:
            rp(); pb["hips"].location.z = s*H*(0.012 if is_tank else 0.018); pb["spine"].rotation_euler.x = s*0.05; pb["head"].rotation_euler.x = -s*0.04
            if not is_tank: pb["tail1"].rotation_euler.z = s*0.18; pb["tail2"].rotation_euler.z = s*0.24
            ka(f)
    def f_run():
        # 찌그러짐 없는 아기자기한 통통 걷기 (다리 ±0.26 rad + 귀여운 바운스 + 꼬리 살랑)
        for f, lr, rr, hop, tw, wd in [(1,0.26,-0.26,0.03,0.16,0.04),(7,0,0,0.075,0,0),(13,-0.26,0.26,0.03,-0.16,-0.04),(19,0,0,0.075,0,0),(25,0.26,-0.26,0.03,0.16,0.04)]:
            rp(); pb["hips"].location.z = hop*H*(0.35 if is_tank else 1.0); pb["hips"].rotation_euler.y = wd*(0.4 if is_tank else 1.0)
            pb["spine"].rotation_euler.x = 0.04 if is_tank else 0.08
            if not is_tank:
                pb["legL"].rotation_euler.x = lr; pb["legR"].rotation_euler.x = rr
                pb["armL"].rotation_euler.x = (rr*0.85 if is_quad else rr*0.25); pb["armR"].rotation_euler.x = (lr*0.85 if is_quad else lr*0.25)
                pb["tail1"].rotation_euler.z = tw; pb["tail2"].rotation_euler.z = tw*1.2
            ka(f)
    def f_atk():
        rp(); ka(1)
        rp(); pb["hips"].location.z = H*0.05; pb["spine"].rotation_euler.x = -0.26; pb["head"].rotation_euler.x = -0.22; ka(7)
        rp(); pb["hips"].location.y = -D*0.09; pb["spine"].rotation_euler.x = 0.42; pb["head"].rotation_euler.x = 0.25; ka(14)
        rp(); ka(24)
    def f_jmp():
        rp(); ka(1)
        rp(); pb["hips"].location.z = -H*0.06; ka(5)
        rp(); pb["hips"].location.z = H*0.20; ka(13)
        rp(); ka(22)

    mk(name+"_Idle", f_idle); mk(name+"_Run", f_run); mk(name+"_Attack", f_atk); mk(name+"_Jump", f_jmp)
    bpy.ops.object.mode_set(mode='OBJECT')

    dst = os.path.join(out_dir, name + ".glb")
    bpy.ops.export_scene.gltf(filepath=dst, export_format='GLB', export_animations=True, export_nla_strips=True, export_force_sampling=True)
    print("BUILT & RIGGED:", dst)

build_and_rig("Triceratops", "quad", "#8ad6a2", "#ffb45c")
build_and_rig("Spino", "biped", "#72b8eb", "#ff845c")
build_and_rig("Velociraptor", "biped", "#46b89e", "#ffe066")
build_and_rig("Tank", "tank", "#7d93a8", "#ff6e63")
