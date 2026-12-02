# Anatomy assets and credits

## Landing exhibit

The landing uses an indexed GLB made from published anatomical geometry. [Download the manifest](../public/credits/exhibit-assets.json) for original input IDs, source attribution, changes, and triangle counts.

| Source | Selected content | License and attribution |
| --- | --- | --- |
| [Official BodyParts3D PART-OF 4.0 archive](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html) | Scan-aligned skin, ribs, skeleton, skull, brain, windpipe, vessels, stomach and intestines. The exact FJ and FMA IDs are in the manifest. | BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. [Official license](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Anatomy Explorer organ export](https://anatomy-explorer-arian.netlify.app/models/organs.glb) | Four heart chambers, five lung lobes, the left main bronchus and liver. | Z-Anatomy, Gauthier Kervyn and Marcin Zielinski, CC BY-SA 4.0. Anatomy Explorer conversion, ArianArsenal, CC BY-SA 4.0. Derived from BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Japan. [Conversion credits](https://github.com/ArianArsenal/anatomy-explorer/blob/main/CREDITS.md) · [Upstream license](https://github.com/Z-Anatomy/Models-of-human-anatomy/blob/master/License.txt) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

The combined exhibit GLB and the static WebP images derived from it are distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The direct BodyParts3D inputs keep their original CC BY 4.0 notice. The Z-Anatomy license names separately licensed contributions for brain and white matter, the inner ear, cranial nerves and foramina, and a kidney. Those Z-Anatomy components were excluded from the import. The displayed brain comes directly from the official BodyParts3D archive.

Changes include common-frame alignment, selection by original file or mesh name, welding, error-bounded simplification, normal recalculation, and texture-free materials. The outer skin is clipped for a classroom cutaway, with additional clearance at the pelvis. Materials are illustrative and some structures such as small branches and tissue layers are omitted.

To rebuild from the named inputs, run `node scripts/convert-exhibit.mjs /path/to/partof_BP3D_4.0_obj_99 /path/to/organs.glb`. Then run `node --experimental-strip-types scripts/render-exhibit.mjs` with FFmpeg and cwebp to regenerate the static views.

## Anatomy lab and simulation

The existing interactive teaching atlas and compatibility diagram are original HOMEOSTASIS illustrations. They remain available in the anatomy lab and simulation during this landing-only redesign. [Original atlas source](../src/anatomy/geometry.ts) · [SVG source](../src/anatomy/AnatomyDiagram.tsx) · [Lab asset manifest](../public/credits/anatomy-assets.json)

No commercial anatomy viewer assets, reference screenshots, or third-party fonts ship with the product.
