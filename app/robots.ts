import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/sg/admin/', '/api/'],
      },
      {
        userAgent: [
          'Googlebot',
          'OAI-SearchBot',
          'Google-Extended',
          'GPTBot',
          'ChatGPT-User',
          'ClaudeBot',
          'PerplexityBot',
          'Applebot',
          'Amazonbot',
          'CCBot',
        ],
        allow: '/',
        disallow: ['/admin/', '/sg/admin/', '/api/'],
      },
    ],
    sitemap: 'https://beeshubfarmland.com/sitemap.xml',
  };
}
