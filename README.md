# Terranova tents in their weather

A real-time 3D viewer for a tent rebrand concept. Three tents, each pitched in a place that suits it: Cloud River Pro on an alpine ridge, Mongar below the Matterhorn, Cloud Up EXT in low green hills.

- **Test 1**: the pitched tent, with wind and lamp controls
- **Test 2**: the pole frame and inner tent on their own
- **Test 3**: scroll to lift the cover off the frame while the landscape fades to white
- **Test 4**: scroll to turn the lamp up from nothing to 150 lumens, then float the cover, inner tent and groundsheet apart, with each layer labelled
- **Test 5**: scroll to pitch it: poles, inner tent, landscape, then the cover
- **Test 6**: scroll through the weather, from a breeze to a gale to lights on at night
- **Test 7**: scroll to turn a line drawing into the real tent
- **Test 8**: scroll to slice the cover open
- **Test 9**: scroll through a close-up tour of the details

## Run it

There is no build step, but it needs a web server (opening `index.html` directly won't work):

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Link straight to a view with `#mongar`, `#mongar/inner`, `#mongar/lift`, `#mongar/layers`, `#mongar/build`, `#mongar/weather`, `#mongar/drawing`, `#mongar/slice` or `#mongar/tour` (also `river-pro` and `cloud-up`).

## Files

- `index.html`: page, text and per-tent settings
- `app.js`: scene, lighting, cloth, camera and the scroll stories
- `engine.js`: three.js 0.170 (MIT), trimmed to the parts used here
- `inner.js`: frame, inner tent and groundsheet
- `l/`, `m/`, `c/`: models, textures and backgrounds for Cloud River Pro, Mongar and Cloud Up EXT. `l/` also holds textures shared by all three

The Hanken Grotesk font loads from Google Fonts.

## Credits

Terrain: swisstopo. Portfolio concept, not affiliated with any tent maker.
