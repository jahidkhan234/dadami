interface FetchOptions {
  revalidate?: number;
  init?: RequestInit & {
    next?: {
      revalidate?: number;
      tags?: string[];
    };
  };
}

export const baseUrl =
  process.env.NEXT_PUBLIC_APP_URL || 'https://www.betheven.com';

export async function serverFetchJson<T>(
  path: string,
  options: FetchOptions = {}
): Promise<T | null> {
  const { revalidate = 60, init } = options;

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      next: {
        revalidate,
        ...init?.next
      }
    });

    if (!response.ok) {
      console.error(
        `[serverFetchJson] Failed to fetch ${path}: ${response.status} ${response.statusText}`
      );
      return null;
    }

    return (await response.json()) as T;
  } catch (error) {
    console.error(`[serverFetchJson] Error fetching ${path}:`, error);
    return null;
  }
}
