# study-book

Turn a textbook into an interactive study site, one page per section. Each page carries a full lesson (not a summary), every figure with its own caption, a hover glossary between English terms and Chinese, flashcards, a short self-test, and one hand-built interactive that lets the reader operate the section's key mechanism.

Pages are written by AI agents ([Claude Code](https://claude.com/claude-code)), one section per agent. Everything an agent needs to know is in a written spec, and a script checks each page before a separate review pass looks at it in a browser. **Live demo:** _link added after GitHub Pages is on_.

## How the pipeline runs

```
source text (PDF)
   │  pdftotext / pdfimages      one scratch folder per section: text + figures
   ▼
writer agent (one per section)   reads AUTHORING.md + the reference section
   │                             writes  chNN/sC-N.html      lesson prose
   │                                     data/sC-N.js        glossary + quiz
   │                                     assets/widgets/sC-N.{js,css}  the interactive
   ▼
tools/check_section.py           static gate, must pass before the agent reports
   ▼
agent report                     files, figures, facts it was unsure of, parts left out
   ▼
review pass in a browser         a different session, so the writer does not grade itself
   ▼
data/toc.js: ready: true
```

The design choices that matter:

- **The spec is the interface.** [`AUTHORING.md`](AUTHORING.md) is written for the agent, not for a human developer. It fixes the source rules (teach from the extracted text only; no facts from memory; paraphrase, never translate sentence by sentence; keep every number and gene symbol exact), the reader it writes for, the page skeleton, the data format, and what the report must contain. A new section is a new task against the same spec, so the 40th page follows the same rules as the 1st.
- **Agents own one section and nothing shared.** A writer may only create its own four files. If it needs a change in `app.js`, `style.css` or the table of contents, it says so in its report instead of making it. That keeps parallel writers from colliding.
- **Content is data, behavior is shared.** Prose lives in the page; the glossary, quiz and widget data live in `data/sC-N.js` as `window.SECTION`. One engine, [`assets/app.js`](site/assets/app.js), turns that into term links, the glossary drawer, flashcards, the quiz with saved scores, figure lightbox, hotspot figures, a step-through "lab bench" component, the pager and reading progress.
- **The gate checks what an agent is likely to get wrong.** `check_section.py` confirms that the page and data files exist, that the page has every element the engine hooks into, that every local `src`/`href` resolves, that every script passes `node --check`, that the data file has the right shape (complete glossary entries, at least one flashcard, four options per quiz question with a valid answer index and an explanation), and that every glossary term actually occurs in the lesson text.
- **The report is part of the output.** Each agent ends by listing the figures it used, every fact it was unsure about, and every part of the source it left out and why. Those lists are what a human reviews, instead of rereading 40 pages. The [report for the demo section](reports/s12-1.md) shows what this catches: it flagged a reversed ratio in the source text and two equations that were lost in PDF extraction.
- **No build step.** Plain HTML, CSS and JavaScript with no modules and no `fetch`, so the whole site opens from disk or from any static host.

## Background

I built this to study a cancer biology textbook for my own reading: about 40 section pages across four chapters. That site is not published here because its text and figures come from a copyrighted book. The demo in this repo runs the same pipeline on an openly licensed textbook, *Biology 2e*, §12.1 (Mendel's experiments and the laws of probability).

## Layout

```
AUTHORING.md               spec for the writer agents
reports/                   one agent report per section
tools/check_section.py     static gate for one section
site/
  index.html               table of contents with reading state
  data/toc.js              chapters, sections, ready flags
  assets/app.js            shared engine
  assets/style.css         shared components
  chNN/sC-N.html           one page per section
  data/sC-N.js             glossary and quiz for that section
  assets/widgets/sC-N.*    the section's interactive
  img/                     figures
```

## Run it

```bash
python3 -m http.server -d site 8731      # or just open site/index.html
python3 tools/check_section.py 1.1       # needs node on PATH to read the data file
```

## License

Code (`site/assets/app.js`, `site/assets/style.css`, the widget scripts, `tools/`): MIT.

Demo content (the lesson pages, data files, figures and reports for *Biology 2e*): adapted from *Biology 2e* by Mary Ann Clark, Jung Choi and Matthew Douglas, ©2026 Rice University, licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), and shared under the same license. Access for free at [openstax.org](https://openstax.org/details/books/biology-2e).
