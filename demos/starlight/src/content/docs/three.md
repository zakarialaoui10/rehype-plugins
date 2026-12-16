---
title: Three.js scenes
description: Embed interactive Three.js scenes from inline data or a JSON URL.
---

Use a `three` fenced code block with a serializable Three.js object:

```three
{
  metadata: { version: 4.7, type: "Object", generator: "Object3D.toJSON" },
  geometries: [
    { uuid: "box-geometry", type: "BoxGeometry", width: 1, height: 1, depth: 1 }
  ],
  materials: [
    { uuid: "box-material", type: "MeshStandardMaterial", color: 0xff9900 }
  ],
  object: {
    uuid: "scene",
    type: "Scene",
    children: [
      {
        uuid: "box",
        type: "Mesh",
        geometry: "box-geometry",
        material: "box-material"
      }
    ]
  }
}
```

Or point the block at a JSON file. This example loads [room.json](/scenes/room.json):

```three
/scenes/room.json
```
