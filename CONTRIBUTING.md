# Contributing to LifeStack

For a correction, include the exact [course](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/) link, the statement in question, the reason for the change and a credible source. Use [Discussions](https://github.com/dmoliveira/biology-for-computer-science-and-engineering/discussions) for questions and drafts. Respect other learners and do not post personal records, private backups or sensitive field locations.

## Lessons and models

- Edit the relevant file in [src/course](src/course). Lesson IDs appear in links and locally saved work. Preserve them when improving wording.
- Include a concrete observation, one example that shows the reasoning, plausible answer choices, an open problem and an independently checked solution. Point to further reading with the chapter number. Distinguish synthetic counts from observations.
- Register new modules in [study.js](src/study.js). Update the term plan, counters, assets and tests when changing course size.
- Keep numerical functions in [models.js](src/models.js), the interactive controls in [labs.js](src/labs.js) and links and views in [main.js](src/main.js). Include a control with a known output and explain what the model omits.
- Check the site with keyboard navigation and a narrow viewport. Run the commands in the [README](README.md). With Playwright WebKit installed, also run `WEBKIT=1 npm run test:browser`.
- Submit a small pull request with a reproducible example and screenshots for visual changes. Review changes to links and local data formats for compatibility.

## Media

The [illustration notes](docs/art.md) contain the GPT Image prompts. The cell is schematic. The decorative molecule on the chemistry cover is a visual motif. Use the interactive geometry lab to reason about the three specified molecules.

The three shorts use original Canvas animations with edited synthetic narration generated in Sound. The MP3s contain the timed narration used by the films, including visual lead-ins. [Film metadata](src/films.js) contains caption cues for each clip. The [renderer](scripts/films.js) uses the published MP3s, Node Canvas and FFmpeg with libx264 and AAC. Run `node scripts/films.js` from the root to rebuild the MP4s, posters and WebVTT files. Review captions and playback after every timing change.

The app bundles DM Sans, Source Serif 4 and Lucide. Their notices ship with the static site. Leave development logs, personal data and private generation sources out of commits.
