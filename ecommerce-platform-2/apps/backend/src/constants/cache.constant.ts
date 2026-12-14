export const CACHE_KEYS = {
  CATEGORIES: {
    module: 'categories',
    version: 'v1',
    actions: {
      getAllNested: {
        key: () => `categories:v1:all:nested`,
        ttl: 3600, // 1 hour
      },
      getHomeRoot: {
        key: () => `categories:v1:home:root`,
        ttl: 3600, // 1 hour
      },
    },
  },
  PRODUCTS: {
    module: 'products',
    version: 'v1',
    actions: {
      getDefaultList: {
        key: () => `products:v1:list:default`,
        ttl: 300, // 5 minutes
      },
      getFeatured: {
        key: (limit: number) => `products:v1:home:featured:${limit}`,
        ttl: 3600, // 1 hour
      },
      getDetail: {
        key: (identifier: string) => `products:v1:detail:${identifier}`,
        ttl: 600, // 10 minutes
      },
      searchSuggest: {
        key: (q: string, limit: number = 10) =>
          `products:v1:search-suggest:${q.toLowerCase().trim()}:${limit}`,
        ttl: 600, // 10 minutes
      },
    },
  },
  BANNERS: {
    module: 'banners',
    version: 'v1',
    actions: {
      getByPosition: {
        key: (position: string) => `banners:v1:${position}`,
        ttl: 3600, // 1 hour
      },
    },
  },
  HOME: {
    module: 'home',
    version: 'v1',
    actions: {
      getBanners: {
        key: () => `home:v1:banners`,
        ttl: 3600, // 1 hour
      },
    },
  },
};
