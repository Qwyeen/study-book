# How to write one section of the study book

This guide tells you how to add one section page. Your task names a finished reference section R.M. Read these four files before you start:

- `site/chRR/sR-M.html` (page structure and prose style)
- `site/data/sR-M.js` (glossary, quiz, and widget data)
- `site/assets/widgets/sR-M.js` and `site/assets/widgets/sR-M.css` (a custom interactive)
- `site/assets/style.css` (the shared components that you can use)

## The reader and the goal

The reader is a graduate student from a neighboring field, with undergraduate science. She reads this page instead of the book. Thus the page must carry the full content of the section: each argument, each example, each number, each figure, and each sidebar. Do not write a thin summary. If the section is long, add more beats.

## Source rules

1. Teach from the book text only. The extracted text of each section is in the scratchpad folder that your task names. Read all of it before you write.
2. Do not add facts from memory. One exception: a short definition of a term that the book assumes the reader knows.
3. Write the lesson in your own words. Do not translate the book sentence by sentence, and do not copy passages. If a different order teaches better, change the order. Quote only short terms.
4. If the section refers to supplementary material that your task provides, read it and include its main points.
5. Keep every number, name, date, and gene symbol exact.

## Language

- Write the narrative in Chinese, in short and natural sentences.
- Keep technical terms in English in the prose (for example aneuploidy, oncogene, gene names). The glossary supplies the Chinese.
- Do not use em-dashes. Do not stack "不是…而是…" patterns. Do not ask the reader questions in the middle of the lesson.
- Write as one peer to another. Do not add filler or praise.

## Clarity

The reader must understand each sentence with only the page in front of her.

- Explain each concept at its first use. If the book assumes the concept, add one or two plain sentences of background.
- Do not compress an idea into a short phrase. Write out who does what and what the result is.
- Example: do not write "一张靠数后代" for a genetic map. Say that the researcher counts how often two traits separate in the offspring. Say that this frequency gives the distance between the two genes.
- After each abstract statement, give a concrete example or say how people get the result.
- Explain each label, number, and abbreviation that a figure or a hotspot note shows.
- Do not refer to a thing that the page did not introduce.
- Before you report, read the page as a person who did not read the book. Fix each sentence that such a reader cannot follow.

## Files for section C.N

| File | Content |
|------|---------|
| `site/chCC/sC-N.html` | The page: hero, beats, cards, quiz. `chCC` is the chapter number with two digits, for example `ch02`. |
| `site/data/sC-N.js` | `window.SECTION = { id, glossary, quiz, ... }` |
| `site/assets/widgets/sC-N.js` | The interactive code for this section |
| `site/assets/widgets/sC-N.css` | Styles for this section only |
| `site/img/ch0C/fig-C-M.png` | Figures from the book |

Do not edit `style.css`, `app.js`, `toc.js`, `index.html`, or the files of a different section. If you need a change there, say so in your report.

## Page structure

Copy the skeleton of the reference page and keep these parts in this order. The page is one folder below `site/`, so each path to `assets/`, `data/`, `img/` and `index.html` starts with `../`.

1. Top bar. Change only the text `Chapter C · §C.N`.
2. Hero: kicker, an `h1` that is a hook in Chinese, the original English section title in `.hero-en`, a two-sentence lede, and `.hero-meta`. A hero visual in `.hero-fig` is optional. If you do not have one, set `style="grid-template-columns: 1fr;"` on the hero.
3. `.page` with the `.rail` list and `<main class="prose" id="lesson">`.
4. Beats: `<section class="beat" id="bK">` with `<h2><span class="n">0K</span>title</h2>`. Each beat is one step of the argument.
5. A last beat named 小结 that ends with `<p class="endmark no-terms">§C.N 完</p>`.
6. `#cards-sec` and `#quiz-sec`, the footer, the drawer, the scrim, and the lightbox. Copy them unchanged, but put the correct section number in the footer.
7. Scripts in this order: `../data/toc.js`, `../data/sC-N.js`, `../assets/app.js`, `../assets/widgets/sC-N.js`.

Keep the rail list in step with the beats.

## Shared components

- `figure.plate` and `figure.plate.two`: dark panels for book figures. Put `class="zoomable"` on the image.
- `figure.plate.hot`: an image with numbered `.spot` buttons. Each button has a `data-note` text. Place a spot with `style="left:..%;top:..%"`.
- `aside.mnote`: a margin note. Use it for the place in the book (figure and sidebar numbers) and for links to later chapters that the book itself names.
- `p.pull`: one key sentence. `div.bignum`: one key number.
- `div.bench`: tab strip, stage, and information panel. Call `SB.bench(root, steps, draw, options)` from your widget file. `steps` is a list of `{ en, zh, what, why, fig }`, and `draw(step, index, stage)` paints the stage. Options are `whatLabel`, `whyLabel`, `startLabel`, and `stepWord`.
- If the text of an element must not get term links, add `class="no-terms"` to the element.

## Figures

The page and its scripts are in `site/chCC/`. Thus each image path in the page, in the data file, and in the widget file starts with `../img/`.

1. Find the images: `pdfimages -list -f FIRST -l LAST source.pdf`. Your task gives the page range.
2. Extract them to the scratchpad with `pdfimages -png -p -f FIRST -l LAST <pdf> <prefix>`.
3. Open each image with the Read tool to identify it. The alt text in the extracted text helps.
4. Copy each one to `site/img/ch0C/` with the name `fig-C-M.png` (add a, b, c for panels).
5. Include every figure of the section. Write the caption in your own words and name the figure number.

## Tables

Some sections have data tables.

1. Write each table as an HTML `<table>` inside `<figure class="plate tbl">`.
2. Keep each row and each number of the table.
3. Keep the English names, and add the Chinese for each name.
4. Put the table number in the `figcaption`, and say in your own words how to read the table.
5. Explain each column heading and each abbreviation in the caption or in the prose near the table.

## Data file

```js
window.SECTION = {
  id: 'C.N',
  glossary: [
    { k: 'aneuploid', en: 'aneuploid / aneuploidy', zh: '非整倍体', alias: ['aneuploidy'], sec: '§1.4', card: true, def: '...' }
  ],
  quiz: [
    { id: 'q1', q: '...', options: ['...', '...', '...', '...'], answer: 0, why: '...' }
  ]
};
```

- If the prose contains `k` or an alias as a whole word, the engine links the term. The match ignores case. Add the plural and other forms as aliases.
- Include each English term that the prose uses, also terms from earlier sections.
- `zh` is the standard Chinese term. `def` is one or two sentences in Chinese, in your own words. `sec` is the section that first introduces the term.
- Set `card: true` on 8 to 12 terms that are new in this section.
- Write 3 quiz questions with 4 options each. Test understanding of the argument, not recall of a detail. `why` explains the answer.

## The interactive

Each section has one main interactive. It lets the reader operate the key mechanism or the key argument of the section. Examples: a cross that the reader runs, a process that the reader steps through, a comparison that the reader toggles.

- Use plain JavaScript. Do not use libraries, `fetch`, or modules. The reader opens the file from disk, and the page must work there.
- Put the dark stage inside `.bench` or `.plate`. Use the accent color `#ff6aa9` on dark surfaces.
- Prefix the class names in your CSS file with `sC-N-`.
- Make sure that the layout works at a width of 375 px.

## Checks before you report

```bash
python3 tools/check_section.py C.N
```

The script must pass. Then read your page once more against the source text. List each paragraph, figure, and sidebar of the source. For each one, name the beat that covers it.

Do not use the browser pane. A different session checks the pages there.

## Report

Give a short report with these items:

- The files that you made.
- The figure list.
- Each fact that you were not sure about.
- Each part of the source that you left out, with the reason.
- Each change that you need in a shared file.
