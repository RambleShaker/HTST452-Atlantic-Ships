export type HeroImage = {
  src: string;
  srcSet?: string;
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
  authors: readonly string[];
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
  authors: ['Gavin Graham', 'Grace Faucher'],
  description: 'An HTST 452 research exhibition on the caravel, carrack, and galleon in the sixteenth-century Atlantic.',
  hero: {
    title,
    image: {
      "kind": "historical",
      "src": "/images/collection/armada-2400.webp",
      "srcSet": "/images/collection/armada-960.webp 960w, /images/collection/armada-2400.webp 2400w",
      "width": 2400,
      "height": 1878,
      "alt": "English and Spanish sailing ships crowd a painted sea battle, with three large vessels in the foreground.",
      "caption": "English Ships and the Spanish Armada, August 1588, late sixteenth century. An emblematic English view of the campaign, rather than a literal record of every ship.",
      "credit": "Anonymous, English School. National Maritime Museum, Greenwich, London. Caird Fund. BHC0262",
      "rights": "Public domain; faithful reproduction via Wikimedia Commons (Public Domain Mark).",
      "locator": "Rights record: https://commons.wikimedia.org/wiki/File:English_Ships_and_the_Spanish_Armada,_August_1588_RMG_BHC0262.jpg",
      "sourceUrl": "https://www.rmg.co.uk/collections/objects/rmgc-object-11754"
},
    summary: 'How did technological advancements in shipbuilding and navigation shape Atlantic trade networks during the sixteenth century?',
  },
  navigation: [
    { label: 'Introduction', href: '#chapter-introduction' },
    { label: 'Trade', href: '#chapter-ships-and-atlantic-trade' },
    { label: 'Design', href: '#chapter-design-and-functionality' },
    { label: 'Case Studies', href: '#chapter-historical-significance' },
    { label: 'Comparison', href: '#chapter-comparison' },
    { label: 'Bibliography', href: '#sources' },
  ],
};
