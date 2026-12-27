# Contributing to LifeStack

[Report a correction or accessibility barrier](https://github.com/dmoliveira/biology-for-computer-science-and-engineering/issues/new/choose) with the exact course link, evidence and a proposed improvement. For projects and learning questions use [Discussions](https://github.com/dmoliveira/biology-for-computer-science-and-engineering/discussions). Be kind, cite the source and leave private backups, identifying data and sensitive field locations out of posts.

## Make one focused change

1. Start with the [study guide](docs/guide.md). State what a student should be able to explain, predict or build after the change.
2. Preserve lesson IDs and module order. They appear in public links, drafts, backups and the review schedule. Keep older exports readable and test new fields in [study.js](src/study.js).
3. Use the checks below. Submit a small pull request with a reproducible input, expected output and screenshots for visual changes. Describe any checks you could not run.

## Where to edit

| Material | Files and expectations |
| --- | --- |
| Lessons | [Course data](src/course/) and [reading list](src/readings.json). Use a concrete observation, a definition, a mechanism, an engineering connection and an example with units. Include plausible alternatives, a hint, reasoning, an application and a written problem with a worked answer. Add an `investigation` with a question and a worked answer. Set the lesson’s `lab` when it differs from the module default. For a custom starting point add `trial` with `values` in control order and `step` set to zero unless using a diffusion snapshot. Check numerical values independently. |
| Scenarios | Use the lesson ID in the [scenario bank](src/scenarios/) and keep the lesson’s scientific scope. Write one correct decision and two plausible alternatives. Give every choice a different reason. For a small data table, reproduce its calculation in the [scenario checks](tests/scenarios.test.js). Review [state and shuffling](src/scenario-data.js) when changing the format. |
| Math | Coordinate [methods](src/methods.js), [worked figures](src/math-figures.js) and [numbered problems](src/math-problems.js). A numerical lesson has a method ID and a starting hint. Preserve the indices used in public links and [progress records](src/math-state.js). Check [lesson arithmetic](tests/arithmetic.test.js) independently from the stored answer key. |
| Paths | [Study data](src/study.js) defines module order, lesson links and paths. [Planner](src/paths.js) supplies the weekly schedule and [term cases](src/cases.js) integrate each three-module group. Preserve numbering when adding material. |
| Glossary and search | Terms and definitions come from lesson data. [Search](src/search.js) indexes only public material. Keep student content out of shared URLs, search indexes and template text. |
| Atlas | [Plates](src/plates.json) include the lesson, alt text, labels and percentage coordinates. Check every pin against its illustration, the mobile labels and the identification clues. Use a source for structural claims. |
| 3D cell | [Geometry](src/cell-geometry.js) uses named organelle groups. Coordinate [tour and lesson targets](src/cell-syllabus.js) with the camera and tests. Keep Three.js behind the [dynamic import](src/cell.js). The illustrated link uses the uncropped 3:2 cell plate. Keep all six buttons reachable and mark the two carriers separately. Check keyboard selection, switching at the same stop, the automatic fallback and both views offline. |
| Models | Put numerical rules in [models](src/models.js) or [experiments](src/experiments.js). Model views in [labs](src/labs.js) and [explorers](src/explorers.js) return SVG, a textual result and table rows. Add a directory question in [resources](src/resources.js). Check the control extrema, replay, labels, units and assumptions. Keep parameters compatible with existing trial links. |
| Code | [Challenges](src/challenges.js) include starter code, four distinct fixtures, a reference solution and a limitation. Run in the [isolated interpreter](src/runner.js) on an explicit user action. Never send student source to the page’s own JavaScript evaluator, remote services or a URL. |
| Workshops | Each [activity](src/workshops.json) uses two validated presets, one lesson and a worked key. Keep IDs and ordering stable so QR codes and printed page references keep working. Rebuild both books when you change the text, settings, labels, diagrams or results. |
| Portfolio | Keep each [reflection](src/portfolio-data.js) linked to a different module. The [editor and preview](src/portfolio.js) must export only selected entries, optional replay settings and the closing reflection. Check [privacy tests](tests/portfolio.test.js) and [browser journeys](tests/portfolio.js) after changing export behavior. |
| Projects | Edit [the workbook](docs/workbook.md). The site reads this file directly. Preserve each numbered heading and its Check, Extend and Submit bullets. Include data and attribution if a project depends on observations. |
| Field data | The [penguin source notes](public/data/README.md) describe the CC0 snapshot, attribution and missing values. Keep observation data distinct from synthetic examples. |

## Local verification

Use Node.js 24 or later and run from the checkout root.

```bash
npm ci
npm test
npm run build
npx playwright install chromium webkit
npm run test:browser
WEBKIT=1 npm run test:browser
npm run test:routes
```

The [route check](tests/routes.js) walks the public search index, numbered math problems and internal links at a 320 px viewport. It also checks bookmark and note changes across tabs. The browser suite serves the built files, simulates study and backup flows, opens every lab, plays the films where supported and checks common page widths and accessibility. It exercises student code in a worker. For the live site, set `SITE_URL` to the Pages URL including the trailing slash. Tests use temporary browser profiles. Manually inspect charts, image labels, keyboard focus and print output too.

## Rebuild the two workshop books

The PDFs are checked in. Ordinary site builds only need Node.js. To reproduce them, use the Node dependencies and Playwright Chromium above, Python 3.12 or newer, and Poppler’s `pdftoppm` on the command path.

```bash
python3 -m venv .work/books-venv
source .work/books-venv/bin/activate
python3 -m pip install -r scripts/books-requirements.txt
npm run books
npm run check:books
npm test
npm run build
```

[The renderer](scripts/books.js) captures the lab’s own SVG and output with the saved settings. [The typesetter](scripts/books.py) embeds the course fonts, the figures and a QR code per page. [The print check](scripts/check-books.py) opens the finished files, renders each page and decodes the QR targets. [The course tests](tests/workshops.test.js) cross-check the PDF links against the current trial settings. Inspect a sample at actual size and review any changed reasoning before committing the two [PDFs](public/output/pdf/).

## Offline edition

The [build step](scripts/offline.js) versions the public production files and packages the [worker](src/offline-worker.js) after Vite finishes. The site registers it only after a student requests an offline copy. Keep the cache within the Pages project scope. Never cache student records or external requests. The worker verifies file contents against per-release SHA-256 checksums before reuse or activation. Each edition has its own cache, so a failed update can leave the active edition in place. The [browser test](tests/offline.js) supplies an incorrect data file and checks that a retry fetches just that asset. It also checks scoped installation, real disconnection, media seeking, course updates, repair and removal with an unrelated cache present. Use `node scripts/icons.js` to regenerate the install icons from the project helix.

## Media and licensing

[Illustration notes](docs/art.md) record the GPT Image prompts. Images are schematic. The chemistry cover is decorative. Use the interactive geometry lab for the three specified molecules.

The [eight short films](docs/media.md) use original Canvas animation, edited OpenAI Sound narration, captions and transcripts. [Cues](src/films.js) drive both transcripts and WebVTT. [The renderer](scripts/films.js) uses the published MP3s, Canvas and FFmpeg. Check captions and playback after every timing change.

Original contributions use the repository’s [MIT license](LICENSE). Keep notices for fonts, Lucide, QuickJS and any additional licensed assets. Include attribution for datasets. Keep development logs, private recordings, credentials and personal data out of commits.
