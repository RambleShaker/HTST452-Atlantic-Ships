export type HeroImage = {
  src: string;
  width: number;
  height: number;
  caption: string;
} & (
  | { kind: 'illustrative'; alt: '' }
  | { kind: 'historical'; alt: string; credit: string; rights: string; sourceUrl: `http${'' | 's'}://${string}` }
);

interface Exhibition {
  name: string;
  lang: string;
  series: string;
  number: number;
  seriesSize: number;
  description: string;
  introduction: string;
  hero: {
    title: string;
    accent: string;
    summary: string;
    image: HeroImage;
  };
  navigation: readonly { label: string; href: `#${string}` }[];
}

export const exhibition: Exhibition = {
  name: 'The History Room',
  lang: 'en',
  series: 'University history series',
  number: 1,
  seriesSize: 3,
  description: 'A digital history exhibition prototype with space for narrative, artifacts, and sources.',
  introduction: 'Follow the exhibition from historical context to primary evidence and interpretation. The subject, artifacts, and citations will be added as research is verified.',
  hero: {
    title: 'The History',
    accent: 'Room',
    summary: 'A digital exhibition about the past and the traces it leaves behind.',
    image: {
      kind: 'illustrative',
      src: '/images/archive-study.jpg',
      width: 1774,
      height: 887,
      alt: '',
      caption: 'AI-generated illustration · Placeholder image',
    },
  },
  navigation: [
    { label: 'Overview', href: '#overview' },
    { label: 'Chapters', href: '#chapters' },
    { label: 'Sources', href: '#sources' },
  ],
};
