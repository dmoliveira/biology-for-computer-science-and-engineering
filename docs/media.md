# 🎙️ Field Notes

These short animations use original JavaScript and Canvas scenes, with generated narration from OpenAI Sound. Each film has a local MP4, an MP3 for listening, a poster and WebVTT captions in [public/films](../public/films/). The player displays the transcript from [src/films.js](../src/films.js). Both fourth-year films use a naturalist’s voice and the same calculations as their interactive labs.

| Episode | Question | Interactive follow-up |
| --- | --- | --- |
| [The random walk](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#film/diffusion) | Can motion without a destination spread a crowd? | [Diffusion](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/diffusion) |
| [Why size matters](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#film/scale) | How does surface area change relative to volume? | [Scale](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/scale) |
| [Moths in plain sight](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#film/selection) | When could camouflage affect future generations? | [Drift and sampling weights](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/drift) |
| [The invisible stripes](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#film/stripe) | How can bright and dark bands look uniform? | [Sampling](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/sampling) |
| [A short lever](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#film/lever) | How can the same load need less force to support it? | [Joint mechanics](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/lever) |
| [Two reefs, twenty fish](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#film/reef) | Where are two random draws more likely to differ? | [Community diversity](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/diversity) |
| [A leaf on a 23-hour clock](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#film/driftclock) | What happens when a 23-hour rhythm crosses midnight? | [Biological clock](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/clock) |
| [Where to draw the line](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#film/iris) | Which mistakes change when the petal length cutoff moves? | [Iris measurements](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/iris) |

## Rebuild a film

Run `npm ci` and install FFmpeg with the H.264 encoder. Run `node scripts/films.js stripe` from the repository root to regenerate the MP4, captions and poster for the sampling film using its existing MP3. Specify more names separated by spaces or omit names to render the whole set. System fonts and encoder versions can affect pixels and file size.

The narration was edited for pacing and loudness. The lever episode removes a repeated line. Review the finished audio against the cues, including the first and last syllables. Watch the final mix with captions enabled. The drawings use simplified geometry, idealized forces and invented populations. The clock follows an illustrative leaf under steady light. The iris film plots all 150 observations from the [UCI Iris snapshot](../public/data/iris.md) by R. A. Fisher, with measurements by Edgar Anderson. The data are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The film uses the course CSV, which adds a header and removes a blank line.
