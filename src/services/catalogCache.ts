
export function createCatalogCache<T>(
  fetchData: () => Promise<T>,
  ttlMs: number,
  now: () => number = Date.now,
) {
  let cachedData: T | null = null;
  let expiresAt = 0;
  let pendingFetch: Promise<T> | null = null;

  async function get(): Promise<T> {
    if (cachedData !== null && now() < expiresAt) {
      return cachedData;
    }

    if (pendingFetch !== null) {
      return pendingFetch;
    }

    const request = fetchData();
    pendingFetch = request;

    try {
      const data = await request;

      cachedData = data;
      expiresAt = now() + ttlMs;

      return data;
    } finally {
      pendingFetch = null;
    }
  }

  return { get };
}
