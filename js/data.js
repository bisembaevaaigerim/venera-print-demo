window.VP = window.VP || {};

VP.config = {
  company: "Venera Print",
  whatsapp: "77000000000",
  whatsappLabel: "+7 700 000 00 00",
  crmEndpoint: "",
  workdayEndsAt: 18,
  daysOff: [0]
};

VP.load = {
  current: "medium",
  levels: {
    low: { label: "Производство свободно", extraDays: 0 },
    medium: { label: "Средняя загрузка", extraDays: 1 },
    high: { label: "Высокая загрузка", extraDays: 2 }
  }
};

VP.urgency = [
  { id: "normal", name: "Обычно", note: "Стандартный срок", mult: 1, mode: "normal" },
  { id: "urgent", name: "Срочно", note: "+30%, на 1 день быстрее", mult: 1.3, mode: "urgent" },
  { id: "express", name: "Экспресс", note: "+50%, готово завтра", mult: 1.5, mode: "express" }
];

VP.categories = [
  { id: "all", name: "Все услуги" },
  { id: "film", name: "Наклейки и плёнки" },
  { id: "wide", name: "Широкоформат" },
  { id: "print", name: "Печать" },
  { id: "rigid", name: "УФ и жёсткие материалы" },
  { id: "merch", name: "Сувениры" }
];

VP.designOption = { id: "design", name: "Нужен дизайн макета", type: "fixed", value: 3000 };

VP.services = [
  {
    id: "sticker", name: "Наклейки", cat: "film", tag: "ST",
    text: "Стикеры любой формы на плёнке. Раскладка на лист 1×1 м.",
    method: "sheet", sheetW: 1000, sheetH: 1000, gap: 1, tariff: 4000,
    baseDays: 2, minDays: 1, minPrice: 1000,
    presets: [[50, 50], [70, 70], [100, 100], [100, 50]],
    variants: [
      { id: "gloss", name: "Глянцевая плёнка", mult: 1 },
      { id: "matte", name: "Матовая плёнка", mult: 1 },
      { id: "clear", name: "Прозрачная плёнка", mult: 1.2 }
    ],
    options: [
      { id: "lam", name: "Ламинация", type: "percent", value: 20 },
      { id: "cut", name: "Плоттерная резка по контуру", type: "percent", value: 15 }
    ]
  },
  {
    id: "uvdtf", name: "UV DTF", cat: "film", tag: "UV",
    text: "Объёмные переводные наклейки на рулон 59 см.",
    method: "roll", rollW: 590, gap: 2, tariff: 12000, unit: "m",
    baseDays: 2, minDays: 1, minPrice: 2000,
    presets: [[50, 50], [80, 40], [100, 100]],
    options: []
  },
  {
    id: "oracal", name: "Оракал", cat: "film", tag: "OR",
    text: "Печать на плёнке Oracal, рулон 1,2 м.",
    method: "roll", rollW: 1200, gap: 2, tariff: 4000, unit: "m2",
    baseDays: 1, minDays: 1, minPrice: 1500,
    presets: [[300, 300], [500, 700], [1000, 1000]],
    variants: [
      { id: "o140", name: "Оракал 140 г", mult: 0.75 },
      { id: "o200", name: "Оракал 200 г", mult: 1 },
      { id: "perf", name: "Перфорированный", mult: 1 }
    ],
    options: [
      { id: "lam", name: "Ламинация", type: "perM2", value: 1500 },
      { id: "mount", name: "Монтажная плёнка", type: "perM2", value: 2000 }
    ]
  },
  {
    id: "plotter", name: "Плоттерная резка", cat: "film", tag: "PL",
    text: "Резка цветного винила до 1,2 м. Надписи, логотипы.",
    method: "roll", rollW: 1200, gap: 5, tariff: 4000, unit: "m2",
    baseDays: 1, minDays: 1, minPrice: 1500,
    presets: [[200, 100], [500, 200], [1000, 300]],
    options: [
      { id: "mount", name: "Монтажная плёнка", type: "perM2", value: 2000 },
      { id: "install", name: "Монтаж на объекте", type: "perM2", value: 1000 }
    ]
  },
  {
    id: "metal", name: "Металлизированная плёнка", cat: "film", tag: "MT",
    text: "Золото и серебро. Резка до 1,2 м.",
    method: "roll", rollW: 1200, gap: 5, tariff: 3500, unit: "m2",
    baseDays: 2, minDays: 1, minPrice: 1500,
    presets: [[200, 100], [500, 200]],
    options: [
      { id: "mount", name: "Монтажная плёнка", type: "perM2", value: 2000 }
    ]
  },
  {
    id: "banner", name: "Баннер", cat: "wide", tag: "BN",
    text: "Широкоформатная печать на рулоне 1,5 м. Длина любая.",
    method: "roll", rollW: 1500, gap: 0, tariff: 2000, unit: "m2",
    baseDays: 1, minDays: 1, minPrice: 2000,
    presets: [[1000, 2000], [1500, 3000], [1000, 3000]],
    options: [
      { id: "eyelets", name: "Люверсы по периметру", type: "perPiece", value: 1000 },
      { id: "hem", name: "Проклейка края", type: "perM2", value: 300 }
    ]
  },
  {
    id: "flag", name: "Флаг", cat: "wide", tag: "FL",
    text: "Печать на флаговой ткани, рулон 1,2 м.",
    method: "roll", rollW: 1200, gap: 0, tariff: 3500, unit: "m2",
    baseDays: 2, minDays: 1, minPrice: 2000,
    presets: [[900, 1350], [1000, 1500]],
    options: [
      { id: "sew", name: "Обработка края и карман", type: "perPiece", value: 1500 }
    ]
  },
  {
    id: "print", name: "Печать А4 / А3", cat: "print", tag: "A4",
    text: "Цветная и ч/б печать документов и листовок.",
    method: "piece",
    baseDays: 0, minDays: 0, minPrice: 0,
    variants: [
      { id: "a4bw", name: "А4 ч/б", price: 50 },
      { id: "a4c", name: "А4 цветная", price: 100 },
      { id: "a3bw", name: "А3 ч/б", price: 150 },
      { id: "a3c", name: "А3 цветная", price: 250 },
      { id: "a3g", name: "А3 цветная, глянец", price: 500 },
      { id: "a5g", name: "А5 цветная, глянец", price: 120 }
    ],
    options: [
      { id: "lam", name: "Ламинация", type: "perPiece", value: 200 }
    ]
  },
  {
    id: "cards", name: "Визитки", cat: "print", tag: "VC",
    text: "Классические визитки 90×50 мм.",
    method: "piece",
    baseDays: 1, minDays: 1, minPrice: 2000,
    variants: [
      { id: "one", name: "Односторонние", price: 35 },
      { id: "two", name: "Двусторонние", price: 45 }
    ],
    options: [
      { id: "lam", name: "Ламинация", type: "percent", value: 30 }
    ]
  },
  {
    id: "pvc", name: "ПВХ с оракалом", cat: "rigid", tag: "PV",
    text: "Таблички и вывески на ПВХ с наклеенной плёнкой.",
    method: "area", tariff: 10000, minArea: 0.05,
    baseDays: 2, minDays: 1, minPrice: 2000,
    presets: [[300, 200], [600, 400], [1000, 500]],
    options: [
      { id: "holes", name: "Отверстия для крепления", type: "perPiece", value: 300 }
    ]
  },
  {
    id: "uvdirect", name: "Прямая УФ-печать", cat: "rigid", tag: "UP",
    text: "Печать прямо на изделии: дерево, стекло, пластик.",
    method: "area", tariff: 20000, minArea: 0.01,
    baseDays: 2, minDays: 1, minPrice: 1500,
    presets: [[100, 100], [200, 300], [500, 500]],
    options: [
      { id: "white", name: "Подложка белым", type: "percent", value: 20 }
    ]
  },
  {
    id: "acrylic", name: "Акрил с УФ-печатью", cat: "rigid", tag: "AK",
    text: "Таблички, награды и стенды из акрила.",
    method: "area", tariff: 30000, minArea: 0.02,
    baseDays: 3, minDays: 2, minPrice: 3000,
    presets: [[150, 100], [297, 210], [600, 400]],
    options: [
      { id: "stand", name: "Подставка", type: "perPiece", value: 2200 },
      { id: "spacers", name: "Дистанционные держатели", type: "perPiece", value: 1500 }
    ]
  },
  {
    id: "merch", name: "Мерч с нанесением", cat: "merch", tag: "MR",
    text: "Кружки, футболки, кепки, шопперы с вашим логотипом.",
    method: "piece",
    baseDays: 3, minDays: 1, minPrice: 0,
    variants: [
      { id: "mugw", name: "Кружка белая", price: 1600 },
      { id: "mugc", name: "Кружка хамелеон", price: 2000 },
      { id: "tee", name: "Футболка", price: 7000 },
      { id: "hood", name: "Толстовка оверсайз", price: 15000 },
      { id: "cap", name: "Кепка", price: 3000 },
      { id: "shop", name: "Шоппер", price: 3500 },
      { id: "pen", name: "Ручка с надписью", price: 600 },
      { id: "note", name: "Блокнот с гравировкой", price: 2500 },
      { id: "badge", name: "Значок", price: 300 },
      { id: "key", name: "Брелок с надписью", price: 1500 }
    ],
    options: [
      { id: "pack", name: "Фирменный пакет", type: "perPiece", value: 500 }
    ]
  },
  {
    id: "canvas", name: "Холст на подрамнике", cat: "merch", tag: "HL",
    text: "Фото и картины на холсте, готовые к подвесу.",
    method: "piece",
    baseDays: 3, minDays: 2, minPrice: 0,
    variants: [
      { id: "c4060", name: "40×60 см", price: 4000 },
      { id: "c5070", name: "50×70 см", price: 5000 },
      { id: "c6080", name: "60×80 см", price: 8500 },
      { id: "c6090", name: "60×90 см", price: 10000 },
      { id: "c80100", name: "80×100 см", price: 14000 }
    ],
    options: []
  }
];
