export const DURATION = 60;
export const POSTER_TIME = 4.2;

export const PALETTE = {
  paper: 0xf8f7f3,
  paperHex: '#f8f7f3',
  peach: 0xf0e9de,
  peachDeep: 0xede5d8,
  travertine: 0xdfd3c0,
  travertineEdge: 0xcabaa3,
  ink: 0x292d26,
  inkHex: '#292d26',
  muted: 0x72736a,
  mutedHex: '#72736a',
  line: 0xdeded5,
  orange: 0xbd4c2b,
  orangeHex: '#bd4c2b',
  orangeHover: 0x9d3b20,
  orangeSoft: 0xeac5ac,
  dark: 0x292f28,
  darkHex: '#292f28',
  darkCard: 0x414538,
  champagne: 0xd9ac8a,
  champagneHex: '#d9ac8a',
  sand: 0xe5ceac,
  sealBg: 0xeee7d6,
  sealBorder: 0xd3c9b4,
  sealText: 0x716144,
  brass: 0xd3a776,
  wood: 0xc89e72,
  ceramic: 0xfbf9f4,
  leafGreen: 0x4e7c44,
  leafBright: 0x6ba057,
};

// 7 stations positioned cleanly along Z and X so neighboring stations never intrude
export const STATIONS = [
  { x: 0, y: 0, z: 0 },       // S1 Origin
  { x: 0, y: 0, z: -28 },     // S2 Promise
  { x: 3.2, y: 0, z: -56 },   // S3 06 Ingredients Carousel
  { x: 0, y: 0, z: -86 },     // S4 Everyday Applications (dark olive)
  { x: -3.2, y: 0, z: -116 }, // S5 Service & COA Gyroscope (dark olive -> sand)
  { x: 0, y: 0, z: -146 },    // S6 Nationwide Network Map
  { x: 0, y: 0, z: -176 },    // S7 Brand Seal & Contact
];

export const CHAPTERS = [
  {
    id: 'origin',
    index: '01 / 07',
    start: 0,
    end: 7.5,
    mode: 'light',
    label: ['序', 'ORIGIN'],
    eyebrow: ['RUIXIN FOOD INGREDIENTS · EST. RUGAO', 'RUIXIN FOOD INGREDIENTS · EST. RUGAO'],
    title: ['睿鑫食品', 'RUIXIN FOOD'],
    subtitle: ['从一份纯净配料出发，陪伴每一份好味道发生', 'Thoughtful food ingredients. Everyday goodness.'],
    layout: 'center-bottom',
  },
  {
    id: 'promise',
    index: '02 / 07',
    start: 7.5,
    end: 14.5,
    mode: 'light',
    label: ['主张', 'OUR PROMISE'],
    eyebrow: ['01 — OUR PROMISE', '01 — OUR PROMISE'],
    title: ['用心选配料，\n让好味道发生。', 'Better ingredients.\nBetter food.'],
    subtitle: [
      '专注食品添加剂贸易与供应链服务，让产品、规格与供货清晰对接。',
      'Connecting carefully selected food ingredients to everyday production needs.',
    ],
    badges: [
      ['食品级标准', 'Food-grade'],
      ['源头严选', 'Selected with care'],
      ['稳定供货', 'Reliable supply'],
    ],
    layout: 'left',
  },
  {
    id: 'products',
    index: '03 / 07',
    start: 14.5,
    end: 25.5,
    mode: 'light',
    label: ['产品', 'INGREDIENTS'],
    eyebrow: ['02 — SELECTED INGREDIENTS', '02 — SELECTED INGREDIENTS'],
    title: ['六款精选配料，\n回应四大需求。', 'Six ingredients.\nFour core categories.'],
    subtitle: [
      '从防腐保鲜、品质改良，到植物蛋白与天然风味，多规格食品级配料齐备。',
      'From preservation and quality improvement to plant protein and natural flavor.',
    ],
    items: [
      { name: ['山梨酸钾', 'Potassium Sorbate'], cat: ['防腐保鲜', 'Preservation'], spec: 'Assay ≥99.0%', t0: 15.0, t1: 16.8 },
      { name: ['山梨酸', 'Sorbic Acid'], cat: ['防腐保鲜', 'Preservation'], spec: 'GB 1886.190', t0: 16.8, t1: 18.6 },
      { name: ['丙酸钙', 'Calcium Propionate'], cat: ['防腐保鲜', 'Preservation'], spec: 'GB 25548', t0: 18.6, t1: 20.4 },
      { name: ['磷酸盐', 'Phosphates'], cat: ['品质改良', 'Quality'], spec: 'STPP / SAPP / SHMP', t0: 20.4, t1: 22.1 },
      { name: ['大豆分离蛋白', 'Soy Protein Isolate'], cat: ['植物蛋白', 'Plant Protein'], spec: 'Protein ≥90%', t0: 22.1, t1: 23.8 },
      { name: ['脱水香葱', 'Dehydrated Scallion'], cat: ['天然风味', 'Natural Flavor'], spec: '100% Natural AD/FD', t0: 23.8, t1: 25.5 },
    ],
    layout: 'left',
  },
  {
    id: 'applications',
    index: '04 / 07',
    start: 25.5,
    end: 35.5,
    mode: 'dark',
    label: ['应用', 'APPLICATIONS'],
    eyebrow: ['03 — EVERYDAY APPLICATIONS', '03 — EVERYDAY APPLICATIONS'],
    title: ['融入日常，\n不止一种好味道。', 'Part of the food\nwe enjoy every day.'],
    subtitle: [
      '从清晨出炉的面包、顺滑酸奶，到清爽柑橘饮品与暖心调味食品。',
      'From morning artisan bread and creamy yogurt to citrus drinks and savory foods.',
    ],
    cards: [
      { idx: '01', name: ['烘焙与面制品', 'Bakery & Flour'], desc: ['留住新鲜与松软', 'Freshness & soft texture'] },
      { idx: '02', name: ['乳品与营养食品', 'Dairy & Nutrition'], desc: ['适配多元配方需求', 'Formulation stability'] },
      { idx: '03', name: ['饮料与调味品', 'Beverages & Seasonings'], desc: ['守护风味与稳定度', 'Crisp flavor & balance'] },
      { idx: '04', name: ['肉制品与方便食品', 'Meat & Convenience'], desc: ['保水乳化，自然增香', 'Retention & savory aroma'] },
    ],
    layout: 'left',
  },
  {
    id: 'service',
    index: '05 / 07',
    start: 35.5,
    end: 43.5,
    mode: 'dark',
    label: ['服务', 'SUPPLY CARE'],
    eyebrow: ['04 — CARE AT EVERY STEP', '04 — CARE AT EVERY STEP'],
    title: ['配料供应，\n每一步都认真。', 'Ingredient supply.\nCare at every step.'],
    subtitle: [
      '不仅是产品本身，更是清晰可查的资料与言出必行的交付安排。',
      'Clear compliance documents, sample support, and responsive logistics.',
    ],
    pillars: [
      { num: '01', name: ['规格资料对接', 'Clear Documentation'], desc: ['COA、规格书与样品快速对接', 'COA, specification sheets & samples'] },
      { num: '02', name: ['样品与报价沟通', 'Samples & Quotations'], desc: ['按配方需求匹配规格与报价', 'Tailored specifications and pricing'] },
      { num: '03', name: ['仓储与物流配套', 'Warehousing & Logistics'], desc: ['包装、备货与发运从容协调', 'Coordinated inventory & dispatch'] },
      { num: '04', name: ['长期供货支持', 'Ongoing Supply Support'], desc: ['稳定批次供给，陪伴持续生产', 'Consistent batch supply partnership'] },
    ],
    layout: 'left',
  },
  {
    id: 'network',
    index: '06 / 07',
    start: 43.5,
    end: 51.5,
    mode: 'light',
    label: ['覆盖', 'COVERAGE'],
    eyebrow: ['05 — NATIONWIDE SUPPLY', '05 — NATIONWIDE SUPPLY'],
    title: ['立足长三角，\n服务全国客户。', 'Rooted in Rugao.\nServing China.'],
    subtitle: [
      '扎根江苏南通如皋市，依托长三角区位与仓储物流配套，高效响应全国各地采购需求。',
      'Based in Rugao, Jiangsu in the Yangtze River Delta, delivering reliably nationwide.',
    ],
    facts: [
      { key: ['如皋基地', 'Rugao Hub'], val: ['江苏南通 · 长江镇', 'Changjiang Town, Rugao, Jiangsu'] },
      { key: ['长三角联动', 'YRD Network'], val: ['上海 · 苏州 · 南京 · 杭州', 'Shanghai · Suzhou · Nanjing · Hangzhou'] },
      { key: ['全国发运', 'Nationwide'], val: ['14+ 核心节点城市直达', 'Direct supply across major Chinese hubs'] },
    ],
    layout: 'left',
  },
  {
    id: 'contact',
    index: '07 / 07',
    start: 51.5,
    end: 60.0,
    mode: 'light',
    label: ['联系', 'CONTACT US'],
    eyebrow: ['06 — LET’S MAKE IT HAPPEN', '06 — LET’S MAKE IT HAPPEN'],
    title: ['每一份用心，\n都有好滋味。', 'Your next great product\nstarts here.'],
    subtitle: [
      '规格书、样品或长期供货计划，欢迎随时与睿鑫食品团队联系。',
      'Quotations, specification sheets, samples or ongoing supply — let’s talk.',
    ],
    layout: 'contact',
  },
];

// Camera keyframes: [time, posX, posY, posZ, lookX, lookY, lookZ]
// Framed so in S2-S6 the 3D sculptural hero sits cleanly on the RIGHT side of 16:9 viewport
// while editorial copy occupies the LEFT ~40% with zero overlap.
export const CAMERA_KEYFRAMES = [
  // S1: Origin hero (0 - 7.5s) — centered majestic sweep down toward stepped sprout emblem
  [0.0,   0.0,  5.6,  11.8,   0.0,  1.2,   0.0],
  [2.8,   0.9,  3.2,   8.3,   0.0,  1.18,  0.0],
  [4.2,   0.45, 2.85,  7.7,   0.0,  1.12,  0.0],
  [6.8,  -0.65, 2.65,  7.2,   0.0,  1.10,  0.0],

  // S2: Promise (7.5 - 14.5s) — camera drifts left so ceramic bowls + scoop sit right-of-center
  [7.8,  -2.2,  3.15,-19.2,  -1.55, 0.85,-28.0],
  [11.0, -1.8,  2.7, -20.2,  -1.45, 0.8, -28.0],
  [13.8, -1.5,  2.55,-20.8,  -1.35, 0.78,-28.0],

  // S3: 06 Selected Ingredients Carousel (14.5 - 25.5s) — framed cleanly right-of-center
  [14.8, -0.35, 3.6, -45.6,   0.25, 0.92,-56.0],
  [20.0, -0.55, 3.35,-46.2,   0.1,  0.88,-56.0],
  [24.8, -0.2,  3.5, -45.8,   0.2,  0.9, -56.0],

  // S4: Everyday Applications — Dark Olive Stage (25.5 - 35.5s)
  [25.8, -2.55, 3.85,-75.8,  -1.85, 0.88,-86.0],
  [30.5, -2.15, 3.55,-76.6,  -1.65, 0.85,-86.0],
  [34.8, -2.55, 3.7, -76.2,  -1.8,  0.88,-86.0],

  // S5: Service & COA Gyroscope (35.5 - 43.5s) — full gimbal margin inside frame
  [35.8, -5.85, 3.15,-105.6, -5.25, 1.38,-116.0],
  [39.5, -5.45, 2.95,-106.2, -5.05, 1.35,-116.0],
  [42.8, -5.7,  3.1, -105.8, -5.15, 1.38,-116.0],

  // S6: China 3D Relief Network Map (43.5 - 51.5s) — shifted cleanly right of facts
  [43.8, -2.75, 5.75,-136.4, -1.85, 0.35,-146.0],
  [47.5, -2.35, 5.25,-137.0, -1.65, 0.32,-146.0],
  [50.8, -2.55, 5.4, -136.7, -1.75, 0.35,-146.0],

  // S7: Contact & Brand Medallion (51.5 - 60.0s)
  [51.8, -2.45, 2.7,-166.9,  -1.75, 1.18,-176.0],
  [56.0, -2.2,  2.5,-167.5,  -1.65, 1.15,-176.0],
  [60.0, -2.3,  2.55,-167.2, -1.7,  1.16,-176.0],
];

export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, u) => a + (b - a) * u;
export const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOut = (x) => 1 - Math.pow(1 - x, 3);
export const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
