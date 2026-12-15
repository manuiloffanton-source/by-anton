export const contact = {
  telegram: { label: 'Telegram', value: '@menweruu', href: 'https://t.me/menweruu' },
  max: {
    label: 'MAX', value: 'Открыть профиль',
    href: 'https://max.ru/u/f9LHodD0cOLql0XqFHU2CyPb4tihaCt_FnwF284afG6usxf8rvYeCfl26pw',
    qr: import.meta.env.BASE_URL + 'max-qr.jpeg',
  },
  phone: { label: 'Телефон', value: '+7 (902) 565-14-12', href: 'tel:+79025651412' },
}
export const services = [
  [
    'Веб-дизайн',
    'Индивидуальный визуальный стиль, продуманная композиция и современный пользовательский интерфейс.',
  ],
  [
    'Разработка сайтов',
    'Адаптивные сайты для бизнеса, многостраничные проекты и функциональные веб-решения.',
  ],
  [
    'Интерактивные анимации',
    'Плавные переходы, выразительная Motion-анимация и интерактивные визуальные эффекты.',
  ],
  ['WebGL & 3D', 'Трёхмерные веб-сцены и интерактивные цифровые пространства.'],
  ['Сопровождение', 'Обновление контента, развитие сайта и добавление необходимых функций.'],
]
export type Frame = [file: string, caption: string]
export interface Project {
  id: string
  title: string
  category: string
  description: string
  url?: string
  color: string
  light?: boolean
  atmosphere: string
  frames: Frame[]
}
const base = 'https://manuiloffanton-source.github.io/'
export const projects: Project[] = [
  {
    id: 'halden', title: 'HALDEN PEAKS', category: 'Luxury Real Estate / Cinematic Experience',
    url: base + 'halden-peaks/', color: '#101e38', atmosphere: '3',
    description: 'Концепт горных резиденций. Прокрутка ведёт камеру от заснеженных склонов через лобби и стеклянные фасады к бассейну на крыше.',
    frames: [['hero','Полёт к башне'],['1','Лобби'],['2','Фасад'],['3','Бассейн']],
  },
  {
    id: 'runway', title: 'RUNWAY', category: 'Fashion / Interactive E-commerce Concept',
    url: base + 'runway-lookbook/', color: '#e9e9e7', light: true, atmosphere: '1',
    description: 'Независимый концепт по референсу, без участия Nike. Свайп вращает карусель образов. По меткам можно изучить вещи, выбрать размер и собрать локальную демо-корзину.',
    frames: [['hero','Подиум'],['look','Детали образа'],['2','Размер'],['cart','Демо-корзина']],
  },
  {
    id: 'blendy', title: 'BLENDY', category: 'Product Design / Interactive Experience',
    url: base + 'blendy/', color: '#dfcfef', light: true, atmosphere: '3',
    description: 'Учебный концепт по референсу. Четыре вкуса сменяют друг друга по свайпу или клику. Фрукты, бутылка и крупные буквы движутся с разной скоростью, создавая глубину.',
    frames: [['hero','Ягоды'],['1','Киви'],['2','Банан'],['3','Клубника']],
  },
  {
    id: 'noir',
    title: 'NOIR COFFEE',
    category: 'Specialty Coffee / Website Design & Development',
    url: base + 'noir-coffee-signature/',
    color: '#231914',
    atmosphere: 'pour',
    description:
      'Концепт сайта спешелти-кофейни. Витрина меняет ракурс от чашки к барной стойке. В разделе «Ритм дня» можно увидеть зал утром, днём и вечером.',
    frames: [
      ['hero', 'Signature Edition'],
      ['pour', 'Витрина'],
      ['craft', 'Ремесло'],
      ['evening', 'Ритм дня'],
    ],
  },
  {
    id: 'orb',
    title: 'IRIDESCENT ORB',
    category: 'Creative Development / WebGL Experiment',
    url: base + 'creative-portfolio/',
    color: '#181323',
    atmosphere: 'prism',
    description:
      'WebGL-эксперимент с преломлением света. Сферу можно вращать и переключать между перламутром, хромом и призмой. При прокрутке камера проходит сквозь поверхность.',
    frames: [
      ['hero', 'Edition II'],
      ['chrome', 'Chrome'],
      ['prism', 'Prism'],
      ['zoom', 'Погружение'],
    ],
  },
  {
    id: 'tish',
    title: 'ТИШЬ',
    category: 'Architecture / Interactive Website',
    url: base + 'tish-house/',
    color: '#dedace',
    light: true,
    atmosphere: 'gallery',
    description:
      'Интерактивная прогулка по дому на берегу Байкала. От вида с воды к деталям фасада, от тактильных материалов к плану комнат и движению света.',
    frames: [
      ['hero', 'Дом у воды'],
      ['material', 'Материалы'],
      ['gallery', 'Галерея'],
      ['plan', 'Планировка'],
    ],
  },
  {
    id: 'spectre',
    title: 'SPECTRE',
    category: 'Automotive / Website Design & Development',
    url: base + 'spectre-detailing/',
    color: '#0b141f',
    atmosphere: 'split',
    description:
      'Концепт сайта детейлинг-ателье. Подвижная граница на фотографии позволяет сравнить покрытие до и после обработки. В галерее можно изучить состав работ для каждого автомобиля.',
    frames: [
      ['hero', 'Ателье'],
      ['split', 'До и после'],
      ['collection', 'Коллекция'],
      ['case', 'Porsche 911'],
    ],
  },
]
export const media = (name: string) => import.meta.env.BASE_URL + 'edition/' + name
export const photo = (name: string) => media(name + '.webp')
export type ReelItem = { name: string; alt: string; kind: 'film' | 'mobile' | 'crop' | 'screen' }
export const showreel: ReelItem[][] = [
  [
    {name:'spectre-collection',kind:'screen',alt:'Коллекция SPECTRE'},
    {name:'noir-mobile',kind:'mobile',alt:'NOIR на смартфоне'},
    {name:'halden',kind:'film',alt:'Полёт к резиденциям HALDEN PEAKS'},
    {name:'runway-look',kind:'crop',alt:'Метки на образе RUNWAY'},
    {name:'tish-gallery',kind:'screen',alt:'Терраса дома Тишь'},
  ],
  [
    {name:'tish-material',kind:'screen',alt:'Материалы фасада'},
    {name:'blendy',kind:'film',alt:'Четыре вкуса BLENDY'},
    {name:'orb-mobile',kind:'mobile',alt:'Сфера на смартфоне'},
    {name:'runway',kind:'film',alt:'RUNWAY — независимый концепт, выбор размера'},
    {name:'noir-pour',kind:'crop',alt:'Приготовление кофе'},
  ],
]
