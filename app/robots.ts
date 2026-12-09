import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.SITE_URL || 'https://graphic.studio'
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin/', '/api/', '/account', '/track/result'] },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
