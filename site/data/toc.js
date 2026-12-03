/* Table of contents for the whole study book.
   Set ready: true once a section page exists and has passed review. */
window.BOOK = {
  title: 'Biology 2e',
  kicker: 'Clark, Choi & Douglas · 2nd edition',
  credit: '改编自 <em>Biology 2e</em>（Mary Ann Clark, Jung Choi, Matthew Douglas，©2026 Rice University），原书按 <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a> 授权。Access for free at <a href="https://openstax.org/details/books/biology-2e">openstax.org</a>. 本站的讲解文字、图注和题目按同一许可发布。这是演示站，章节没有做全。',
  chapters: [
    {
      n: 12,
      en: "Mendel's Experiments and Heredity",
      zh: '孟德尔的实验与遗传',
      sections: [
        { id: '12.1', file: 'ch12/s12-1.html', ready: true, zh: '孟德尔的实验与概率法则', en: "Mendel's Experiments and the Laws of Probability" },
        { id: '12.2', file: 'ch12/s12-2.html', ready: false, zh: '性状与特征', en: 'Characteristics and Traits' },
        { id: '12.3', file: 'ch12/s12-3.html', ready: false, zh: '遗传定律', en: 'Laws of Inheritance' }
      ]
    }
  ]
};
