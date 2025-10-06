export const defaultSEO = {
  title: 'Saga — Find what is happening',
  description: 'Events near you with a beautiful, map-first experience.',
  openGraph: {
    type: 'website' as const,
    title: 'Saga',
    description: 'Discover events on a live map.',
    images: [
      {
        url: '/og.jpg',
        width: 1200,
        height: 630,
        alt: 'Saga',
      },
    ],
  },
  twitter: {
    cardType: 'summary_large_image' as const,
  },
};
