export type HeroImage = {
  src: string;
  width: number;
  height: number;
  caption: string;
} & (
  | { kind: 'illustrative'; alt: '' }
  | { kind: 'historical' | 'supplied'; alt: string; credit: string; rights: string; locator?: string; sourceUrl: `http${'' | 's'}://${string}` }
);

interface Exhibition {
  name: string;
  shortName?: string;
  lang: string;
  series: string;
  description: string;
  hero: {
    title: string;
    summary: string;
    image?: HeroImage;
    imagePlaceholder?: string;
  };
  navigation: readonly { label: string; href: `#${string}` }[];
}

const title = 'Sails, Trade, and Plunder: Ships of the Sixteenth-Century Atlantic';

export const exhibition: Exhibition = {
  name: title,
  shortName: 'Sails, Trade, and Plunder',
  lang: 'en',
  series: 'HTST 452',
  description: 'An HTST 452 research exhibition on the caravel, carrack, and galleon in the sixteenth-century Atlantic.',
  hero: {
    title,
    image: {
      kind: 'supplied',
      src: '/images/grace/image1.png',
      width: 500,
      height: 432,
      alt: 'Painting of a sailing ship at sea with a red flag.',
      caption: 'Cover image supplied in Grace’s workbook. Full title, date, institution, and rights pending.',
      credit: 'Cornelis Verbeeck, attribution supplied in the workbook.',
      rights: 'Usage rights pending verification.',
      sourceUrl: 'https://www.worldhistory.org/Spanish_Galleon/',
    },
    summary: 'How did technological advancements in shipbuilding and navigation shape Atlantic trade networks during the sixteenth century?',
  },
  navigation: [
    { label: 'Bibliography', href: '#sources' },
  ],
};
