export type HeroImage = {
  src: string;
  width: number;
  height: number;
  caption: string;
} & (
  | { kind: 'illustrative'; alt: '' }
  | { kind: 'historical'; alt: string; credit: string; rights: string; locator?: string; sourceUrl: `http${'' | 's'}://${string}` }
);

interface Exhibition {
  name: string;
  lang: string;
  series: string;
  description: string;
  hero: {
    title: string;
    summary: string;
    image: HeroImage;
  };
  navigation: readonly { label: string; href: `#${string}` }[];
}

export const exhibition: Exhibition = {
  name: 'The History Room',
  lang: 'en',
  series: 'University history series',
  description: 'A prototype for a continuous, source-led digital history exhibition.',
  hero: {
    title: 'The History Room',
    summary: 'A place to follow a historical argument from its opening question to the evidence behind it.',
    image: {
      kind: 'historical',
      src: '/images/nypl-reading-room.jpg',
      width: 1910,
      height: 1480,
      alt: 'Rows of tables and lamps stretch toward the arched windows of a reading room.',
      caption: 'Main reading room, the New York Public Library, ca. 1910–1920',
      credit: 'Detroit Publishing Co., publisher · Library of Congress',
      rights: 'No known restrictions on publication',
      locator: 'LC-DIG-det-4a24347',
      sourceUrl: 'https://www.loc.gov/pictures/item/2016812243/',
    },
  },
  navigation: [
    { label: 'Bibliography', href: '#sources' },
  ],
};
