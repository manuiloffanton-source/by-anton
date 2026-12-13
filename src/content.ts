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
export const assets = {
  'noir-hero': {
    alt: 'Главная страница NOIR с чашкой капучино',
    width: 1440,
    height: 900,
    sizes: [640, 1440, 2880],
  },
  'noir-mobile-entry': { alt: 'Первый экран NOIR на смартфоне', width: 780, height: 1380, sizes: [780] },
  'noir-film': {
    alt: 'Приготовление кофе в главе «Ритуал тишины»',
    width: 1440,
    height: 900,
    sizes: [640, 1440],
  },
  'noir-mobile-film': { alt: 'Глава «Ритуал тишины» на смартфоне', width: 780, height: 1166, sizes: [780] },
  'noir-craft': {
    alt: 'Глава NOIR о выборе зерна и способах заваривания',
    width: 1440,
    height: 900,
    sizes: [1440],
  },
  'noir-rhythm': {
    alt: 'Утренний свет в кофейне в главе «Ритм дня»',
    width: 1440,
    height: 900,
    sizes: [1440],
  },
  'orb-immersion': {
    alt: 'Отражающая скульптура ORB в главе Immersion',
    width: 1440,
    height: 740,
    sizes: [640, 1440],
  },
  'orb-mobile': { alt: 'ORB в вертикальном формате', width: 780, height: 1394, sizes: [780] },
  'orb-preview': {
    alt: 'Серебристая поверхность ORB крупным планом',
    width: 1440,
    height: 909,
    sizes: [640, 1440],
  },
  'orb-transformation': {
    alt: 'Изменение формы ORB в главе Transformation',
    width: 1440,
    height: 740,
    sizes: [640, 1440],
  },
  'orb-rebirth': {
    alt: 'Изогнутая поверхность ORB с золотистыми бликами',
    width: 1440,
    height: 740,
    sizes: [640, 1440],
  },
}
export type Asset = keyof typeof assets
export interface Project {
  title: string
  category: string
  description: string
  url?: string
  color: string
  cover: Asset
  mobile?: Asset
  detail: Asset
}
export const projects: Project[] = [
  {
    title: 'NOIR COFFEE',
    category: 'Концепт сайта для кофейни.',
    description:
      'Премиальный сайт кофейни с выразительным визуальным стилем, анимациями и адаптивным интерфейсом.',
    url: 'https://manuiloffanton-source.github.io/noir-coffee-signature/',
    color: '#191714',
    cover: 'noir-hero',
    mobile: 'noir-mobile-entry',
    detail: 'noir-film',
  },
  {
    title: 'ORB EXPERIENCE',
    category: 'WebGL-эксперимент.',
    description:
      'При прокрутке меняются форма объекта, свет и ракурс камеры. В изгибах поверхности движутся отражения, вокруг неё — поле частиц.',
    color: '#101117',
    cover: 'orb-immersion',
    mobile: 'orb-mobile',
    detail: 'orb-transformation',
  },
]

export const showreel: Asset[][] = [
  ['orb-transformation', 'noir-hero', 'orb-rebirth', 'noir-rhythm'],
  ['noir-film', 'orb-preview', 'noir-craft', 'orb-immersion'],
]
