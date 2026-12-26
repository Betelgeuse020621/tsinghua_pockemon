"""Portable, texture-free copies of the landmarks. Run from the project root.

blender -b qinghuayuan-landmarks.blend --python-exit-code 1 \
    --python authoring/export_glb.py -- /path/to/models

In Three.js apply position.fromArray(entry.position) and rotation.y =
entry.rotationY to the GLTFLoader scene to restore its campus placement.
"""
import json
import sys
from functools import lru_cache
from pathlib import Path

import bpy


@lru_cache(None)
def material(kind):
    name, metallic, roughness = {
        0: ("Plaster", 0, .79), 1: ("Auditorium brick", 0, .85),
        2: ("Stone", 0, .63), 5: ("Brick", 0, .82), 9: ("Grey brick", 0, .83),
        14: ("Glazing", .10, .17), 15: ("Tiles", 0, .65),
        16: ("Timber", 0, .54), 17: ("Metal", .61, .32),
        "ink": ("Inscription", 0, .56), "dome": ("Patinated roof", .45, .43),
    }.get(kind, ("Masonry", 0, .75))
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = False
    # Windows cover solid shells. Opaque tinted glazing keeps the backing
    # wall out of sight without relying on transparency sorting or an HDRI.
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (1, 1, 1, 1)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


def paint(mesh, obj, tag):
    ink = mesh.color_attributes.get("Tint")
    if not ink:
        # The old library's three raised characters use a plain ink material.
        rgba = mesh.materials[0].diffuse_color[:] if mesh.materials else (1, 1, 1, 1)
        ink = mesh.color_attributes.new(name="Tint", type="FLOAT_COLOR", domain="POINT")
        ink.data.foreach_set("color", rgba * len(mesh.vertices))
    kinds = [m.get("campus_mask", "ink") for m in mesh.materials]
    for i, kind in enumerate(kinds):
        mesh.materials[i] = material(kind)
    if obj.get("role") != "context":
        return
    if tag == "gate" and 16 in kinds:
        # The original 清华园 characters are part of the gate mesh.
        mesh.materials[kinds.index(16)] = material("ink")
    elif tag == "auditorium" and 17 in kinds:
        # The legacy survey has its own material table. Doors and dome were
        # combined, and its white walls acquired their brick red from a map.
        mesh.materials[kinds.index(17)] = material(14)
        roof = len(kinds)
        mesh.materials.append(material("dome"))
        mesh.materials.append(material(17))
        for face in mesh.polygons:
            kind = kinds[face.material_index]
            if kind == 1:
                for v in face.vertices:
                    ink.data[v].color = (.277, .138, .086, 1)
            elif kind == 16:
                v = face.vertices[0]
                if mesh.vertices[v].co.z > 20:
                    face.material_index = roof
                elif ink.data[v].color_srgb[0] > .5:
                    face.material_index = roof + 1


def export_site(root, folder):
    tag = root["site"]
    bpy.ops.object.select_all(action="DESELECT")
    graph = bpy.context.evaluated_depsgraph_get()
    copies, triangles = [], 0
    for obj in root.children_recursive:
        if obj.type != "MESH" or obj.hide_render:
            continue
        if obj.get("landmark") != tag and not obj.name.startswith("Title · "):
            continue  # excludes studio ground, aprons and photographic props
        mesh = bpy.data.meshes.new_from_object(obj.evaluated_get(graph),
            preserve_all_data_layers=True, depsgraph=graph)
        paint(mesh, obj, tag)
        triangles += len(mesh.loop_triangles)
        copy = bpy.data.objects.new(f"{tag} · {obj.name}", mesh)
        # Keep local coordinates exact even for sites hundreds of metres
        # away. Inverting large world transforms introduces small offsets.
        part = obj
        while part != root:
            copy.matrix_world = part.matrix_parent_inverse @ part.matrix_basis @ copy.matrix_world
            part = part.parent
        copies.append(copy)
    if not copies:
        raise ValueError(f"No building geometry for {tag}")
    filename = tag + ".glb"
    for obj in copies:
        bpy.context.scene.collection.objects.link(obj)
        obj.select_set(True)
    bpy.context.view_layer.update()
    try:
        result = bpy.ops.export_scene.gltf(
            filepath=str(folder / filename), export_format="GLB", use_selection=True,
            export_yup=True, export_texcoords=False, export_image_format="NONE",
            export_vertex_color="NAME", export_vertex_color_name="Tint",
            export_all_vertex_colors=False, export_animations=False, export_skins=False,
            export_morph=False, export_cameras=False, export_lights=False)
    finally:
        for copy in copies:
            mesh = copy.data
            bpy.data.objects.remove(copy, do_unlink=True)
            bpy.data.meshes.remove(mesh)
    if "FINISHED" not in result:
        raise RuntimeError(f"Failed to export {filename}")
    x, north, up = root.matrix_world.translation
    return dict(file=filename, name=root.name, position=[round(v, 4) for v in (x, up, -north)],
                rotationY=round(root.rotation_euler.z, 8), triangles=triangles)


if __name__ == "__main__":
    if "--" not in sys.argv or sys.argv[-1] == "--":
        raise SystemExit("Pass an output folder after --")
    folder = Path(sys.argv[-1]).resolve()
    folder.mkdir(parents=True, exist_ok=True)
    sites = [obj for obj in bpy.context.scene.objects if obj.get("site")]
    if not sites:
        raise ValueError("Open qinghuayuan-landmarks.blend before running this script")
    models = {root["site"]: export_site(root, folder) for root in sites}
    manifest = dict(units="metres", up="+Y", east="+X", south="+Z",
                    rotationUnit="radians", models=models)
    (folder / "origin.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
