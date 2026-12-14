export const contact: { telegram: string; email: string; socials: { label: string; href: string }[] } = {
  telegram: '', // https://t.me/…
  email: '',
  socials: [],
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
]
export const media = (name: string) => import.meta.env.BASE_URL + 'edition/' + name
export const photo = (name: string) => media(name + '.webp')
export type ReelItem = { name: string; alt: string; kind: 'film' | 'mobile' | 'crop' | 'screen' }
export const showreel: ReelItem[][] = [
  [
    { name: 'spectre', kind: 'film', alt: 'SPECTRE — сравнение до и после полировки' },
    { name: 'noir-mobile', kind: 'mobile', alt: 'Мобильная витрина NOIR' },
    { name: 'tish', kind: 'film', alt: 'Тишь — утренняя прогулка у воды' },
    { name: 'noir-pour', kind: 'crop', alt: 'NOIR — приготовление кофе крупным планом' },
    { name: 'noir-craft', kind: 'screen', alt: 'NOIR — три грани ремесла' },
  ],
  [
    { name: 'tish-gallery', kind: 'screen', alt: 'Сосны и горизонт с террасы' },
    { name: 'orb', kind: 'film', alt: 'IRIDESCENT ORB — смена материалов' },
    { name: 'spectre-mobile', kind: 'mobile', alt: 'Мобильная версия SPECTRE' },
    { name: 'noir', kind: 'film', alt: 'Освещение кофейни в разное время суток' },
    { name: 'spectre-collection', kind: 'crop', alt: 'Автомобили в коллекции SPECTRE' },
  ],
]
