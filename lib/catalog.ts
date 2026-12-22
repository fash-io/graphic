import { DEFAULT_STANDARD_TEE_PRICE_NGN } from "./pricing-config.mjs";

export type CatalogProduct = {
  id: number
  slug: string
  name: string
  category: string
  priceNgn: number
  note: string
  image: string
  imageAlt: string
  edition: string
  creator: string
  gallery?: Array<{
    src: string
    alt: string
    label: string
    placeholder?: boolean
  }>
}

export const catalog: CatalogProduct[] = [
  {
    id: 1,
    slug: 'copy-machine-romance',
    name: 'Copy Machine Romance',
    category: 'RAW',
    priceNgn: DEFAULT_STANDARD_TEE_PRICE_NGN,
    note: 'A love letter with bad registration.',
    image: '/products/copy-machine-romance.webp',
    imageAlt: 'Ivory T-shirt with a rough red and black heart print.',
    edition: '001-A',
    creator: 'GRAPHIC. Studio',
    gallery: [
      { src: '/products/copy-machine-romance.webp', alt: 'Ivory T-shirt with a rough red and black heart print.', label: '01 / Front' },
    ],
  },
  {
    id: 2,
    slug: 'flower-with-teeth',
    name: 'Flower With Teeth',
    category: 'POP',
    priceNgn: DEFAULT_STANDARD_TEE_PRICE_NGN,
    note: 'Cute until you get too close.',
    image: '/products/flower-with-teeth.webp',
    imageAlt: 'Black T-shirt with a bright yellow grinning flower print.',
    edition: '001-B',
    creator: 'Sunny Side Down',
    gallery: [
      { src: '/products/flower-with-teeth.webp', alt: 'Black T-shirt with a bright yellow grinning flower print.', label: '01 / Front' },
      { src: '/products/flower-with-teeth.webp', alt: 'Print detail placeholder for Flower With Teeth.', label: '02 / Print detail', placeholder: true },
    ],
  },
  {
    id: 3,
    slug: 'something-is-wrong',
    name: 'Something Is Wrong',
    category: 'ODD',
    priceNgn: DEFAULT_STANDARD_TEE_PRICE_NGN,
    note: 'No further explanation.',
    image: '/products/something-is-wrong.webp',
    imageAlt: 'Black T-shirt with a strange red and cream face print.',
    edition: '001-C',
    creator: 'Lou Ferrante',
    gallery: [
      { src: '/products/something-is-wrong.webp', alt: 'Black T-shirt with a strange red and cream face print.', label: '01 / Front' },
      { src: '/products/something-is-wrong.webp', alt: 'Print detail placeholder for Something Is Wrong.', label: '02 / Print detail', placeholder: true },
      { src: '/products/something-is-wrong.webp', alt: 'Back view placeholder for Something Is Wrong.', label: '03 / Back', placeholder: true },
    ],
  },
  {
    id: 4,
    slug: 'too-much-feeling',
    name: 'Too Much Feeling',
    category: 'TYPE',
    priceNgn: DEFAULT_STANDARD_TEE_PRICE_NGN,
    note: 'For wearing on the outside.',
    image: '/products/too-much-feeling.webp',
    imageAlt: 'Dusty pink T-shirt with an expressive red heart print.',
    edition: '001-D',
    creator: 'Tapeworm Press',
    gallery: [
      { src: '/products/too-much-feeling.webp', alt: 'Dusty pink T-shirt with an expressive red heart print.', label: '01 / Front' },
      { src: '/products/too-much-feeling.webp', alt: 'Print detail placeholder for Too Much Feeling.', label: '02 / Print detail', placeholder: true },
      { src: '/products/too-much-feeling.webp', alt: 'Back view placeholder for Too Much Feeling.', label: '03 / Back', placeholder: true },
      { src: '/products/too-much-feeling.webp', alt: 'Model view placeholder for Too Much Feeling.', label: '04 / Worn', placeholder: true },
    ],
  },
]

export function getCatalogProduct(slug: string) {
  return catalog.find((product) => product.slug === slug) ?? null
}
