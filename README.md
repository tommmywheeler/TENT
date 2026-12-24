# Terranova tents in their weather

A real-time 3D viewer for a tent rebrand concept. Three tents, each pitched in a place that suits it: Cloud River Pro on an alpine ridge, Mongar below the Matterhorn, Cloud Up EXT in low green hills.

- **Test 1**: the pitched tent, with wind and lamp controls
- **Test 2**: the pole frame and inner tent on their own
- **Test 3**: scroll to lift the cover off the frame while the landscape fades to white
- **Test 4**: scroll to float the cover, inner tent and groundsheet apart, with each layer labelled

## Run it

There is no build step, but it needs a web server (opening `index.html` directly won't work):

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Link straight to a view with `#mongar`, `#mongar/inner`, `#mongar/lift` or `#mongar/layers` (also `river-pro` and `cloud-up`).

## Files

- `index.html`: page, text and per-tent settings
- `app.js`: scene, lighting, cloth, camera and the Test 3 and 4 scrolls
- `inner.js`: frame, inner tent and groundsheet
- `l/`, `m/`, `c/`: models, textures and backgrounds for Cloud River Pro, Mongar and Cloud Up EXT. `l/` also holds textures shared by all three

three.js and the Hanken Grotesk font load from public CDNs.

## Credits

Terrain: swisstopo. Portfolio concept, not affiliated with any tent maker.
