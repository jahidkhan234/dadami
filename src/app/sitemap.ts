import { prisma } from '@/lib/db';
import { MetadataRoute } from 'next';

// Force dynamic rendering to avoid build-time database access
export const dynamic = 'force-dynamic';
export const revalidate = 3600; // Revalidate every hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.betheven.com';

  // Static routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0
    },
    {
      url: `${baseUrl}/casino`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9
    },
    {
      url: `${baseUrl}/sports`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9
    },
    {
      url: `${baseUrl}/offers`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8
    },
    {
      url: `${baseUrl}/referral`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7
    },
    {
      url: `${baseUrl}/responsible-gaming`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5
    },
    {
      url: `${baseUrl}/auth/login`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.4
    },
    {
      url: `${baseUrl}/auth/register`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.4
    }
  ];

  // Dynamic routes - Casino games (if you want to include them)
  let gameRoutes: MetadataRoute.Sitemap = [];

  try {
    // Check if database is available
    await prisma.$connect();

    const games = await prisma.game.findMany({
      where: {
        isActive: true
      },
      select: {
        uuid: true,
        lastSyncedAt: true
      },
      take: 1000 // Limit to prevent too large sitemap
    });

    gameRoutes = games.map((game) => ({
      url: `${baseUrl}/casino?game=${game.uuid}`,
      lastModified: game.lastSyncedAt || new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.6
    }));
  } catch (error) {
    console.error('Error fetching games for sitemap:', error);
    // Return empty array if database is not available
    // This prevents build failures while still allowing static routes
  } finally {
    await prisma.$disconnect().catch(() => {
      // Ignore disconnect errors
    });
  }

  return [...staticRoutes, ...gameRoutes];
}
