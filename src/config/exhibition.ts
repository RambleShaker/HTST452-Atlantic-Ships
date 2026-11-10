interface Exhibition {
  name: string;
  lang: string;
  series: string;
  number: number;
  seriesSize: number;
  description: string;
  hero: {
    title: string;
    accent: string;
    summary: string;
    image: {
      src: string;
      caption: string;
    };
  };
  navigation: readonly { label: string; href: `#${string}` }[];
}

export const exhibition = {
  name: 'The History Room',
  lang: 'en',
  series: 'University history series',
  number: 1,
  seriesSize: 3,
  description: 'A digital history exhibition prototype with space for narrative, artifacts, and sources.',
  hero: {
    title: 'The History',
    accent: 'Room',
    summary: 'A digital exhibition about the past and the traces it leaves behind.',
    image: {
      src: '/images/archive-study.jpg',
      caption: 'AI-generated illustration · Placeholder image',
    },
  },
  navigation: [
    { label: 'Overview', href: '#overview' },
    { label: 'Chapters', href: '#chapters' },
    { label: 'Sources', href: '#sources' },
  ],
} as const satisfies Exhibition;
