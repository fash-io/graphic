import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.SITE_URL || 'https://graphic.studio'
  const routes = ['', '/shop', '/archive', '/creators', '/about', '/track', '/support', '/privacy', '/terms', '/checkout']
  const productRoutes = [
    'copy-machine-romance',
    'flower-with-teeth',
    'something-is-wrong',
    'too-much-feeling',
  ]

  return [
    ...routes.map((route) => ({ url: `${baseUrl}${route}`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: route === '' ? 1 : 0.7 })),
    ...productRoutes.map((slug) => ({ url: `${baseUrl}/products/${slug}`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.8 })),
  ]
}
