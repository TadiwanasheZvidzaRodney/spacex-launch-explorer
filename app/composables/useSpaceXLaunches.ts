import type { Launch, PaginatedResponse, LaunchFilter, LaunchQueryOptions } from '~/types/launch';

const API_BASE_URL = 'https://api.spacexdata.com/v4/launches';
const ITEMS_PER_PAGE = 12;

export const useSpaceXLaunches = () => {
  const route = useRoute();
  const router = useRouter();

  // Reactive state from URL query params
  const currentPage = computed(() => {
    const page = Number(route.query.page);
    return isNaN(page) || page < 1 ? 1 : page;
  });

  const currentFilter = computed<LaunchFilter>(() => {
    const filter = route.query.filter as LaunchFilter;
    return ['all', 'past', 'upcoming', 'success', 'failed'].includes(filter) ? filter : 'all';
  });

  // Build query body for POST /launches/query
  const queryBody = computed<LaunchQueryOptions>(() => {
    const query: Record<string, unknown> = {};
    
    if (currentFilter.value === 'past') {
      query.upcoming = false;
    } else if (currentFilter.value === 'upcoming') {
      query.upcoming = true;
    } else if (currentFilter.value === 'success') {
      query.success = true;
    } else if (currentFilter.value === 'failed') {
      query.success = false;
    }

    return {
      query,
      options: {
        page: currentPage.value,
        limit: ITEMS_PER_PAGE,
        sort: { date_unix: 'desc' },
      },
    };
  });

  // Fetch launches with SSR-friendly useAsyncData
  const { data, pending, error, refresh } = useAsyncData<PaginatedResponse<Launch>>(
    () => `launches-${currentFilter.value}-${currentPage.value}`,
    () => $fetch<PaginatedResponse<Launch>>(`${API_BASE_URL}/query`, {
      method: 'POST',
      body: queryBody.value,
    }),
    {
      watch: [currentPage, currentFilter],
    }
  );

  // Navigation helpers
  const goToPage = (page: number) => {
    router.push({
      query: {
        ...route.query,
        page: page.toString(),
      },
    });
  };

  const setFilter = (filter: LaunchFilter) => {
    router.push({
      query: {
        ...route.query,
        filter,
        page: '1', // Reset to page 1 when filter changes
      },
    });
  };

  const nextPage = () => {
    if (data.value?.hasNextPage) {
      goToPage(currentPage.value + 1);
    }
  };

  const prevPage = () => {
    if (data.value?.hasPrevPage) {
      goToPage(currentPage.value - 1);
    }
  };

  return {
    // Data
    launches: computed(() => data.value?.docs ?? []),
    totalPages: computed(() => data.value?.totalPages ?? 0),
    totalLaunches: computed(() => data.value?.totalDocs ?? 0),
    
    // State
    currentPage,
    currentFilter,
    pending,
    error,
    
    // Actions
    refresh,
    goToPage,
    setFilter,
    nextPage,
    prevPage,
  };
};
