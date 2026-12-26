# End-to-end process inventory for 3D reconstruction

This inventory was taken from `main` before the live 3D scenes were rebuilt. The original illustrations are the layout source of truth. Tracy Nguyen’s later quality references describe detail level only; they are not replacement layouts.

No reusable GLTF/GLB/OBJ industrial models exist in the repository. Each End-to-End Process visualisation is a static raster pair (PNG + WebP). TwinInspect has a process illustration, but it is a residential house-inspection concept, not an industrial process.

## Asset type

| Demo | Illustration | Paths | Format |
| --- | --- | --- | --- |
| Warehouse Safety | Cutaway warehouse, navy background | `site/assets/process/01-warehouse-safety.png`, `.webp` | Raster concept art |
| Oil & Gas | Night onshore gas plant | `site/assets/process/02-oil-and-gas.png`, `.webp` | Raster concept art |
| Mining | Open-cut through port | `site/assets/process/03-mining.png`, `.webp` | Raster concept art |
| Chemical processing | Night batch plant | `site/assets/process/04-chemical-processing.png`, `.webp` | Raster concept art |
| TwinInspect | Cutaway home inspection | `site/assets/process/05-twininspect.png`, `.webp` | Raster concept art — left as house inspection |

## Warehouse Safety

Stages on the page: Receiving; Inspection and check-in; Put-away and storage; Picking; Packing and consolidation; Dispatch.

Visible in the original illustration, left to right:

- Receiving dock, blue box truck, roller door, yellow rails, pallet jack, staged cartons
- Inspection benches, monitors, workers in hi-vis, short conveyor
- High-bay racking with blue uprights and orange beams, loaded pallets
- Orange forklifts in aisles, cyan floor flow arrows
- Packing benches, carton stacks, workers
- Dispatch dock, second blue truck, guard booth, fence, trees
- Cutaway grey walls, roof lights, dark navy surround

Previous live 3D: a single indoor room in `site/samples/xr-skilllab/warehouse.js` covering put-away and picking only.

## Oil & Gas

Stages: Exploration and appraisal; Well planning and drilling; Production; Separation and treatment; Compression and metering; Pipeline and export.

Visible in the original illustration:

- Dirt well pad with christmas-tree wellheads and workers
- Horizontal separators and vertical vessels
- Tall treatment columns and dense pipe racks with cyan and amber lines
- Compressor / process building with fans
- Horizontal bullet tanks, loading area
- Lit flare stack, roads, lamps, hills, foreground water
- Night lighting

Previous live 3D: a small daytime pad in `site/samples/oil-gas/scene.js` (wellhead, separators, rack, pumps, flare, export stub).

## Mining

Stages: Exploration and mine planning; Drill and blast; Load and haul; Crush and process; Stockpile and transport; Rehabilitation and closure.

Visible in the original illustration:

- Benched open pit, excavators, haul trucks, drill rig, blast plume, survey drone
- Haul roads and light vehicles
- Crusher / process plant with conveyors and silos
- Grey and brown stockpiles, process ponds
- Rail load-out and train
- Port, ship, crane
- Hills and water

Previous live 3D: a compact pit, one haul truck, two conveyors and a crusher in `site/samples/mining/scene.js`.

## Chemical processing

Stages: Receive and store raw materials; Verify and prepare a batch; Process and mix; Sample and quality check; Store finished product; Package and dispatch.

Visible in the original illustration:

- Tanker unloading, drum and IBC yard, forklift
- Vertical tanks, horizontal tank, bunded storage
- Reactors with agitators, columns, blue process vessel, dense pipe racks
- Laboratory / control building
- Packaging hall with IBCs
- Second tanker at dispatch, warehouse canopy
- Purple flow arrows, night lighting, trees and lamps

Previous live 3D: a small indoor bay in `site/samples/chemical-processing/scene.js` (drums, reactor, two tanks, showers, valves).

## TwinInspect

Stages are a residential inspection workflow (scope, capture, explore, record, model, review, report, follow-up). The illustration is a cutaway house, drone, tablet, wireframe, and checklist. This demo stays a house inspection. It is not rebuilt as an industrial plant.

## Mapping to 3D components

Shared builders live in `site/shared/process-kit.js`. Each industry `scene` / `warehouse.js` places those builders to match the illustration above. Hazard inspect ids from each `content.js` stay registered so scoring still works.

| Industry | Stage | 3D components |
| --- | --- | --- |
| Warehouse | Receiving | Dock, truck, trailer, rails, pallets, pallet jack |
| Warehouse | Inspection and check-in | Inspection benches, monitors, conveyor, workers |
| Warehouse | Put-away and storage | High-bay racks, cartons, forklift |
| Warehouse | Picking | Aisle racks, pick faces, forklift |
| Warehouse | Packing and consolidation | Pack benches, carton stacks, conveyor |
| Warehouse | Dispatch | Dock, truck, booth, fence |
| Oil & Gas | Exploration / drilling / production | Well pad, wellheads, service vehicles |
| Oil & Gas | Separation and treatment | Separators, columns, pipe racks |
| Oil & Gas | Compression and metering | Compressor hall, vessels, meter skid |
| Oil & Gas | Pipeline and export | Bullet tanks, export line, flare |
| Mining | Exploration / drill and blast | Pit benches, drill, blast plume, drone |
| Mining | Load and haul | Excavators, haul trucks, haul road |
| Mining | Crush and process | Crusher, conveyors, plant, ponds |
| Mining | Stockpile and transport | Stockpiles, rail, ship, crane |
| Mining | Rehabilitation | Revegetated benches at the pit rim |
| Chemical | Receive and store | Tanker, drums, IBCs, yard |
| Chemical | Verify / process / sample | Lab, reactors, columns, sample point |
| Chemical | Store / package / dispatch | Finished tanks, pack hall, tanker |

## Licences

Custom procedural geometry authored in this repository. Three.js 0.160 is loaded from jsDelivr (MIT). No third-party industrial GLTF pack is bundled. The original process PNGs/WebPs remain the educational overview images and design references.

## Visual fidelity status

The reconstructed scenes follow each illustration’s process sequence and major equipment groups, and they replace the previous single-zone live scenes. They do **not** yet match the original illustrations’ density, materials, lighting, or equipment fidelity. Side-by-side comparison still shows simplified procedural models rather than a faithful step-inside reconstruction. That acceptance criterion is not met.
