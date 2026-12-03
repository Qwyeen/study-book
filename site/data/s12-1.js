/* Section 12.1 content data: glossary, quiz, the seven traits of Table 12.1 and the bench steps.
   Prose lives in ch12/s12-1.html. Engine code lives in assets/. */
window.SECTION = {
  id: '12.1',

  glossary: [
    { k: 'model system', en: 'model system', zh: '模式系统', sec: '§12.1', card: true,
      def: '特性方便研究的一种生物。人们在它身上研究某个生物学现象，再把结论推广到别的生物。Mendel 的 model system 是豌豆。' },
    { k: 'blending theory', en: 'blending theory of inheritance', zh: '混合遗传说', sec: '§12.1', card: true,
      def: '十九世纪流行的看法：父母的性状在后代身上混合，原来的性状在混合中丢失。Mendel 的实验否定了它。' },
    { k: 'continuous variation', en: 'continuous variation', zh: '连续变异', sec: '§12.1', card: true,
      def: '由许多基因共同决定、在群体里连续分布的性状变化，比如人的身高。它让混合说看起来可信。' },
    { k: 'discontinuous variation', en: 'discontinuous variation', zh: '不连续变异', sec: '§12.1', card: true,
      def: '性状分成界限分明的几类，比如紫花和白花。Mendel 只研究这类性状，所以能看出性状没有混合。' },
    { k: 'self-fertilize', en: 'self-fertilize / self-fertilization', zh: '自花授粉', alias: ['self-fertilization', 'self-fertilizes'], sec: '§12.1',
      def: '花粉在同一朵花里和卵细胞结合。豌豆天然这样繁殖。' },
    { k: 'true-breeding', en: 'true-breeding', zh: '纯种（真实遗传）', sec: '§12.1', card: true,
      def: '后代总是和亲本长得一样的植株。豌豆长期自花授粉，自然形成纯种。' },
    { k: 'hybridization', en: 'hybridization', zh: '杂交', sec: '§12.1', card: true,
      def: '让两个性状不同的纯种个体交配。在豌豆上要靠手工转移花粉。' },
    { k: 'anther', en: 'anther', zh: '花药', sec: '§12.1',
      def: '花里产生花粉的部位。Mendel 在花药成熟前把它摘掉，防止受粉植株自花授粉。' },
    { k: 'stigma', en: 'stigma', zh: '柱头', sec: '§12.1',
      def: '雌蕊顶端有黏性的部位，粘住花粉，让精子沿雌蕊向下到达卵细胞。' },
    { k: 'pollen', en: 'pollen', zh: '花粉', sec: '§12.1',
      def: '携带雄配子（精子）的颗粒。' },
    { k: 'pistil', en: 'pistil', zh: '雌蕊', sec: '§12.1',
      def: '花的雌性部分，柱头在顶端，卵细胞在下方。' },
    { k: 'P0', en: 'P0 (parental generation)', zh: '亲代', sec: '§12.1',
      def: '第一轮杂交所用的植株。' },
    { k: 'F1', en: 'F1 (first filial generation)', zh: '子一代', sec: '§12.1',
      def: 'P0 杂交得到的后代。filial 的意思是“子女的”。' },
    { k: 'F2', en: 'F2 (second filial generation)', zh: '子二代', sec: '§12.1',
      def: 'F1 自花授粉得到的后代。' },
    { k: 'filial', en: 'filial', zh: '子代的', sec: '§12.1',
      def: '“子女的”。F1、F2 里的 F 就是它的首字母。' },
    { k: 'trait', en: 'trait', zh: '性状（具体表现）', alias: ['traits'], sec: '§12.1',
      def: '一个可遗传特征在外观上的一种具体表现。花色是特征，白花和紫花是两种 trait。' },
    { k: 'reciprocal cross', en: 'reciprocal cross', zh: '正反交', sec: '§12.1', card: true,
      def: '成对的两次杂交，第二次把第一次的父本和母本对调。Mendel 用它证明性状来自哪个性别的亲本不影响结果。' },
    { k: 'dominant', en: 'dominant (trait)', zh: '显性（性状）', sec: '§12.1', card: true,
      def: '杂交后原样表现出来的性状。纯种紫花和白花杂交，F1 全是紫花，紫花就是显性。' },
    { k: 'recessive', en: 'recessive (trait)', zh: '隐性（性状）', sec: '§12.1', card: true,
      def: '在杂种身上潜藏、到杂种的后代里又重新出现的性状，比如白花。' },
    { k: 'empirical probability', en: 'empirical probability', zh: '经验概率', sec: '§12.1',
      def: '由观察算出的概率：事件实际发生的次数除以它有机会发生的总次数。' },
    { k: 'theoretical probability', en: 'theoretical probability', zh: '理论概率', sec: '§12.1',
      def: '由对过程的了解算出的概率：预期发生的次数除以可能发生的总次数，前提是各单独结果等可能。' },
    { k: 'product rule', en: 'product rule', zh: '乘法法则', sec: '§12.1', card: true,
      def: '两个独立事件同时发生（“并且”）的概率，等于各自概率相乘。' },
    { k: 'sum rule', en: 'sum rule', zh: '加法法则', sec: '§12.1', card: true,
      def: '两个互斥事件任一发生（“或者”）的概率，等于各自概率相加。' },
    { k: 'mutually exclusive', en: 'mutually exclusive', zh: '互斥', sec: '§12.1',
      def: '两个结果不可能同时发生。' },
    { k: 'dihybrid cross', en: 'dihybrid cross', zh: '双因子杂交', sec: '§12.1',
      def: '同时追踪两个特征的杂交，比如种子颜色和种子形状。' }
  ],

  quiz: [
    { id: 'q1',
      q: '纯种紫花和纯种白花杂交，F1 全开紫花。单看 F1，为什么还不足以推翻混合说？真正推翻它的是哪一步？',
      options: [
        'F1 全紫说明白花性状已被吸收；混合说正是这么预测的，所以 F1 支持混合说',
        '有人可以辩解说紫花“压过”了白花，信息已经丢失；白花在 F2 以约 1/4 的比例原样重新出现，才说明它在 F1 里一直完整保存着',
        'F1 只有一代，必须再看 F3 和 F4，才能判断性状有没有混合',
        '正反交结果相同，说明父本和母本贡献相等，这才推翻了混合说'
      ],
      answer: 1,
      why: '混合说认为原来的性状会在混合中丢失或被吸收。F1 里白花消失，本身还可以被说成白花被吸收了。关键在 F2：白花原样回来，没有变淡，说明决定白花的那份东西在 F1 里没有混掉。' },
    { id: 'q2',
      q: '种子颜色和种子形状独立遗传，黄、圆是显性。在 dihybrid cross 的 F2 里，一株植物“种子黄而皱”的概率是多少？',
      options: ['3/4', '1/4', '3/16', '9/16'],
      answer: 2,
      why: '“黄”并且“皱”，两件独立的事同时发生，用乘法法则：黄的概率 3/4，皱是隐性，概率 1/4，相乘得 3/16。9/16 是又黄又圆的概率。' },
    { id: 'q3',
      q: '一位同学重复 Mendel 的花色实验，只种了 8 株 F2，得到 4 株紫花、4 株白花。最合理的结论是什么？',
      options: [
        '花色在这个品种里不符合 3:1，Mendel 的结论有误',
        '紫花在这个品种里不是显性',
        '样本太小，偶然因素足以让比例偏离 3:1；要检验 3:1，得像 Mendel 那样种大量植株',
        '这些植株一定不是纯种杂交来的'
      ],
      answer: 2,
      why: '概率法则描述的是大量重复时的趋势。8 株太少，偏差可以完全由偶然造成。Mendel 的 F2 花色就有 929 株，七个特征的 F2 合计将近两万株。' }
  ],

  /* The seven characteristics of Table 12.1. icon names the drawing in the widget. */
  traits: [
    { id: 'flower-color', en: 'Flower color', zh: '花色', dom: 'violet', domZh: '紫花', rec: 'white', recZh: '白花', f2: [705, 224] },
    { id: 'flower-position', en: 'Flower position', zh: '花的位置', dom: 'axial', domZh: '腋生', rec: 'terminal', recZh: '顶生', f2: [651, 207] },
    { id: 'plant-height', en: 'Plant height', zh: '株高', dom: 'tall', domZh: '高茎', rec: 'dwarf', recZh: '矮茎', f2: [787, 277] },
    { id: 'seed-shape', en: 'Seed texture', zh: '种子形状', dom: 'round', domZh: '圆粒', rec: 'wrinkled', recZh: '皱粒', f2: [5474, 1850] },
    { id: 'seed-color', en: 'Seed color', zh: '种子颜色', dom: 'yellow', domZh: '黄色', rec: 'green', recZh: '绿色', f2: [6022, 2001] },
    { id: 'pod-shape', en: 'Pea pod texture', zh: '豆荚形状', dom: 'inflated', domZh: '饱满', rec: 'constricted', recZh: '缢缩', f2: [882, 299] },
    { id: 'pod-color', en: 'Pea pod color', zh: '豆荚颜色', dom: 'green', domZh: '绿色', rec: 'yellow', recZh: '黄色', f2: [428, 152] }
  ],

  bench: [
    { mode: 'p0', tab: 'P0 cross', en: 'Cross two true-breeding parents', zh: '第一步：纯种亲本杂交',
      what: '左边是表现显性性状的纯种，右边是表现隐性性状的纯种。花粉从一株转到另一株，种子长成 F1。点“对调父本和母本”，就是 reciprocal cross。',
      why: 'F1 全部表现同一种性状，另一种完全消失。无论花粉从哪一株来，结果都一样。混合说预测的中间类型一株也没有。',
      fig: { src: '../img/ch12/fig-12-3.png', label: 'Figure 12.3', cap: '原书的花色实验：P 代、F1、F2 三层。' } },
    { mode: 'f2', tab: 'F1 self', en: 'Let the F1 self-fertilize', zh: '第二步：F1 自交，数 F2',
      what: '选一个播种数量。每粒种子独立长成一株 F2，按 1/4 的机会表现隐性性状。最后一个按钮用 Mendel 本人数过的株数。',
      why: '隐性性状在 F2 回来了，比例接近 3:1。种得越多，你的比例越接近 Mendel 的真实数字。' },
    { mode: 'runs', tab: 'Sample size', en: 'Why sample size matters', zh: '第三步：样本大小',
      what: '同一个实验重复 40 次。每次种 10 株，或者每次种 1,000 株。每个点是一次实验里隐性性状所占的比例。',
      why: '每次只种 10 株，点散得很开，隐性比例可能是 0%，也可能到一半甚至更多。每次种 1,000 株，点紧紧挤在 25% 附近。这就是 Mendel 需要大样本的原因。' }
  ]
};
