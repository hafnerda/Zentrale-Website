/**
 * Die Karte der Zentrale, übernommen aus der Canva-Karte (zentrale-kneipe-reutlingen.my.canva.site),
 * Stand 06.12.2026. Offensichtliche Tippfehler sind bereinigt.
 *
 * `additives`: Nummern von der Seite „Zusatzstoffe & Allergene“ (siehe hinweise.ts).
 */

export type MenuItemSeed = {
  name: string
  description?: string
  additives?: string
  prices: { size?: string; price: number }[]
  vegetarian?: boolean
}

export type MenuCategorySeed = {
  name: string
  area: 'food' | 'drinks'
  note?: string
  items: MenuItemSeed[]
}

/** Preise für die üblichen Glasgrößen in einem Rutsch */
const sizes = (...pairs: [string, number][]) => pairs.map(([size, price]) => ({ size, price }))
const single = (price: number) => [{ price }]

const BEER_NOTE = 'Alle Biere sind von Natur aus glutenhaltig.'

const fassbier = (name: string, small: string, smallPrice: number, additives?: string) => ({
  name,
  additives,
  prices: sizes([small, smallPrice], ['0,5 l', 4.9], ['1,0 l', 9.4]),
})

const wine = (name: string, description: string, bottle: number | null) => ({
  name,
  description,
  additives: '5',
  prices: sizes(
    ['0,1 l', 3.6],
    ['0,2 l', 6.8],
    ...(bottle ? [['0,75 l', bottle] as [string, number]] : []),
  ),
})

const shortDrink = (name: string, price: number, additives?: string) => ({
  name,
  additives,
  prices: sizes(['2 cl', price]),
})

const longDrink = (name: string, additives: string, price = 7.5, size = '5 cl') => ({
  name,
  additives,
  prices: sizes([size, price]),
})

export const MENU: MenuCategorySeed[] = [
  // Speisen
  {
    name: 'Unsere Standards',
    area: 'food',
    items: [
      { name: 'Currywurst mit Chips', additives: '9', prices: single(5.5) },
      {
        name: 'Currywurst „spezial“',
        description: 'mit Mayo, scharf, Röstzwiebeln und Chips',
        additives: '7, 9, 12',
        prices: single(5.5),
      },
      { name: 'Rote Wurst mit Brötchen und Senf', additives: '2, 12', prices: single(4) },
      {
        name: 'Salami-Baguette',
        description: 'mit Salsa, dazu Cocktail-Dip',
        additives: '1, 2, 7, 9, 12',
        prices: single(7),
      },
      {
        name: 'Schinken-Baguette',
        description: 'mit Salsa, dazu Cocktail-Dip',
        additives: '1, 2, 7, 9, 12',
        prices: single(7),
      },
      {
        name: 'Flammkuchen „Elsässer Art“ oder „Feta“',
        additives: '2, 4, 9, 12',
        prices: single(9),
      },
      { name: 'Chips', additives: '7, 9', prices: single(2.5) },
      { name: 'Nüsschen', prices: single(2.5) },
    ],
  },
  {
    name: 'Tagesabhängig',
    area: 'food',
    note: 'Bitte Aushänge beachten.',
    items: [
      { name: 'Wurstsalat mit Brötchen', additives: '1, 2, 9, 14', prices: single(8.5) },
      {
        name: 'Schnitzelbrötchen',
        description: 'mit Remoulade, Salat, Gurke und Tomate',
        additives: '1, 2, 7, 9, 12',
        prices: single(6),
      },
      { name: 'Tagesessen am Montag', description: 'alle 14 Tage', prices: single(13) },
    ],
  },

  // Getränke
  {
    name: 'Fassbier',
    area: 'drinks',
    note: BEER_NOTE,
    items: [
      fassbier('Augustiner Lagerbier Hell', '0,25 l', 2.8),
      fassbier('Schussenrieder Ott Spezial', '0,25 l', 2.8),
      fassbier('Schussenrieder Hefe hell', '0,3 l', 3.8),
      fassbier('Schussenrieder Pils', '0,3 l', 3.8),
      fassbier('Schussenrieder Kristall', '0,3 l', 3.8),
      fassbier('Radler / Russe', '0,25 l', 2.8, '1, 3, 9'),
      { name: 'Cola- / Saft-Weizen', additives: '1, 3, 9', prices: sizes(['0,5 l', 4.9]) },
    ],
  },
  {
    name: 'Flaschenbier',
    area: 'drinks',
    note: BEER_NOTE,
    items: [
      { name: 'Astra Urtyp', prices: sizes(['0,33 l', 3.5]) },
      { name: 'Schussenrieder Hefe alkoholfrei', prices: sizes(['0,5 l', 4.9]) },
      { name: 'Schussenrieder Hell alkoholfrei', prices: sizes(['0,33 l', 3.5]) },
      { name: 'Schussenrieder Hefe leicht', prices: sizes(['0,5 l', 4.9]) },
      { name: 'Flensburger Pils', prices: sizes(['0,33 l', 3.5]) },
      { name: '2/3 + 1/3', description: 'ohne + mit', prices: sizes(['0,5 l', 4.9]) },
      { name: 'Augustiner alkoholfrei', description: 'Neu', prices: sizes(['0,5 l', 4.9]) },
    ],
  },
  {
    name: 'Sodas & Säfte',
    area: 'drinks',
    items: [
      { name: 'Tafelwasser', prices: sizes(['0,3 l', 2.8], ['0,5 l', 3.5]) },
      { name: 'Cola Zero', additives: '1, 3', prices: sizes(['0,33 l', 3.5]) },
      {
        name: 'Spezi / Cola / Fanta / Sprite',
        additives: '1, 2, 3',
        prices: sizes(['0,3 l', 2.9], ['0,5 l', 4.5]),
      },
      {
        name: 'Bitter Lemon',
        additives: '4, 9, 12',
        prices: sizes(['0,3 l', 2.9], ['0,5 l', 4.5]),
      },
      { name: 'Red Bull', additives: '1, 3, 9, 17', prices: sizes(['0,25 l', 4]) },
      {
        name: 'Apfel-, Johannisbeer-, Orangen-, Maracuja- oder Kirschsaft',
        additives: '9, 12',
        prices: sizes(['0,3 l', 3.5], ['0,5 l', 5]),
      },
      { name: 'Saftschorle', additives: '9, 12', prices: sizes(['0,3 l', 2.9], ['0,5 l', 4.5]) },
      { name: 'Holunderschorle', additives: '9, 12', prices: sizes(['0,3 l', 2.5], ['0,5 l', 4]) },
      { name: 'Diverse Saftspritzer', additives: '9, 12', prices: sizes(['0,33 l', 3.5]) },
    ],
  },
  {
    name: 'Rotweine',
    area: 'drinks',
    items: [
      wine(
        'Marqués de Castilla Barrica, Merlot-Cabernet Sauvignon',
        'La Mancha, Spanien\nAusdrucksstarker Duft von süßen Beeren, Kaffee und ein Hauch von Veilchen. Runder, geschmeidiger Körper, sanft auf der Zunge.',
        25,
      ),
      wine(
        'Quattro Conti, Primitivo di Manduria',
        'Apulien, Italien\nIntensiv rubinrot mit kräftigen Aromen roter Früchte und Kräuter. Schön rund im Mund, saftig, intensiv, mit weichen Tanninen.',
        25,
      ),
      wine(
        'Hauteval G.S.M. Rouge Vieilles Vignes, Mont Baudile Pays d’Hérault IGP',
        'Fonjoya, Languedoc-Roussillon, Frankreich\nAromen von Vanille, gelben Früchten, weißen Blumen und braunem Zucker, dazu einige Röstnoten. Sehr angenehm am Gaumen mit einer üppigen, perfekten Balance, langer Abgang.',
        25,
      ),
    ],
  },
  {
    name: 'Weißweine & Roséweine',
    area: 'drinks',
    items: [
      wine(
        'Eichstetter Grauburgunder Kiefer, trocken',
        'Baden-Kaiserstuhl, Deutschland\nTrocken, kräftig. Feiner Duft nach Quitte, Orangenschale und Mandeln. Frisch und vollmundig.',
        30,
      ),
      wine(
        'Chardonnay Preignes le Neuf',
        'Frankreich\nTrocken und fruchtig, mit einer Note von exotischen Früchten. Eleganter, frischer und ausgewogener Wein.',
        null,
      ),
      wine(
        'Rosé Preignes le Neuf',
        'Frankreich\nFrisch, leicht und fruchtbetont, mit angenehmer Säure. Leicht bis mittelkräftig. Aromen von roten Beeren wie Erdbeere und Himbeere, dazu etwas Zitrus.',
        null,
      ),
    ],
  },
  {
    name: 'Weinschorle',
    area: 'drinks',
    items: [
      { name: 'Rotwein-Schorle', additives: '5', prices: sizes(['0,25 l', 4.5], ['0,5 l', 9]) },
      {
        name: 'Weißwein- / Roséwein-Schorle',
        additives: '5',
        prices: sizes(['0,25 l', 4.5], ['0,5 l', 9]),
      },
      { name: 'Mostschorle weiß / rot', prices: sizes(['0,3 l', 2.9], ['0,5 l', 4.5]) },
      { name: 'Most pur weiß / rot', prices: sizes(['0,3 l', 3.5], ['0,5 l', 5]) },
    ],
  },
  {
    name: 'Schaumweine',
    area: 'drinks',
    items: [
      {
        name: 'Prosecco',
        additives: '5',
        prices: sizes(['0,1 l', 4], ['0,2 l', 8], ['0,75 l', 25]),
      },
    ],
  },
  {
    name: 'Short Drinks',
    area: 'drinks',
    items: [
      shortDrink('Jägermeister', 3),
      shortDrink('Ouzo', 3),
      shortDrink('Ramazzotti', 3),
      shortDrink('Averna', 3),
      shortDrink('Veterano', 3),
      shortDrink('Fernet', 3),
      shortDrink('Jacky', 3),
      shortDrink('Wodka', 3),
      shortDrink('Tequila gold / silber', 3),
      shortDrink('Aquavit / Helbing', 3.5),
      shortDrink('Sambuca hell / dunkel', 3),
      shortDrink('Baileys', 3, '1, 3'),
      shortDrink('Ficken', 3),
      { name: 'Mexikaner', prices: sizes(['2 cl', 2], ['4 cl', 3.5]) },
      shortDrink('Edelwilli', 4),
      shortDrink('Willi', 3.5),
      shortDrink('Cazadores', 4),
      shortDrink('Kilbeggan', 4),
      shortDrink('Jameson', 4),
      shortDrink('Pernod', 4),
    ],
  },
  {
    name: 'Longdrinks',
    area: 'drinks',
    items: [
      longDrink('Wodka Lemon / Tonic', '4, 9, 12'),
      longDrink('Wodka Red Bull', '1, 3, 9, 17', 8.5),
      longDrink('Wodka Energy', '1, 3, 9, 17'),
      longDrink('Gin Tonic', '4, 9'),
      longDrink('Jacky Cola', '1, 3'),
      longDrink('Havanna Cola', '1, 3'),
      longDrink('Captain Cola', '1, 3'),
      longDrink('Bacardi Cola', '1, 3'),
      longDrink('Tequila Sunrise', '1, 9, 12'),
      longDrink('Campari Orange', '1, 12'),
      longDrink('Red Bull Prosecco', '1, 3, 5, 9, 17', 8, '0,3 l'),
      longDrink('Aperol Spritz', '1, 5'),
      longDrink('Limoncello Spritz', '1, 5'),
      longDrink('Lillet Berry', '1, 5'),
    ],
  },
  {
    name: 'Heiße Getränke',
    area: 'drinks',
    items: [
      { name: 'Tasse Kaffee', additives: '3', prices: single(2.7) },
      { name: 'Espresso', additives: '3', prices: single(2) },
      { name: 'Cappuccino', additives: '3, 7', prices: single(3.9) },
      { name: 'Milchkaffee', additives: '3, 7', prices: single(3.9) },
      { name: 'Latte macchiato', additives: '3, 7', prices: single(3.9) },
      { name: 'Heiße Schokolade', additives: '7, 9', prices: single(3.9) },
      { name: 'Tee', prices: single(2) },
      { name: 'Carajillo', additives: '3', prices: single(4.5) },
      { name: 'Glühwein', prices: single(3.5) },
      { name: 'Glühwein mit Schuss', prices: single(5) },
    ],
  },
]
