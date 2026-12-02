# Curriculum

HOMEOSTASIS uses the provisional ten-group curriculum for the Human Body Systems Choice Board. The immune and lymphatic systems share one entry because of their close relationship. The optional reproductive lesson expands the scope without adding a scored system.

The source of the required system order, labels, structures, functions, homeostasis roles, references, and primary mission links is [`src/education/curriculum.ts`](../src/education/curriculum.ts). Organ records have a primary display layer and explicit links to other systems. The structures field covers a wider set of related anatomy than the representative organs in the illustrations. Update this file if classroom names or lesson pairings change. A genuinely new scored system also needs anatomy and scenario coverage. Reference titles and links live in [`src/education/references.ts`](../src/education/references.ts) and mission names come from [`src/simulation/scenarios.ts`](../src/simulation/scenarios.ts).

| Assignment requirement | Where to verify |
| --- | --- |
| Ten systems, primary organs, roles, and contributions to homeostasis | `/teacher#curriculum` links to all ten lessons |
| Everyday examples, related systems, anatomy, and source links | `/learn`, then choose a system |
| Creative game that uses the systems | `/simulate/demo` for the short soccer example; `/simulate` for the campaign and sandbox |
| Complete published rules | `/rules` and `/teacher#game-rules` |
| Scientific references and attribution | `/references` and `/teacher#sources` |

Standard lessons and controls use familiar settings such as soccer, lunch, and waiting for a bus. They explain specialist words as they appear, for example, “hormones, chemical messages that travel in blood.” “Learn more” disclosures and Advanced view let students go deeper at their own pace. Standard and Advanced view use the same physiology engine. A teacher can open the overview, print it, and read any lesson before playing.

Lesson text summarizes factual material through original phrasing. The scientific reference list directs readers to OpenStax Anatomy and Physiology 2e and NIH institutes for fuller explanations. See [the physiology model](PHYSIOLOGY_MODEL.md) for game mechanics, approximations, and parameters and [the anatomical asset notes](ASSET_LICENSES.md) for model provenance and limitations.
