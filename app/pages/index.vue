<script setup lang="ts">
const route = useRoute();

const {
  launches,
  totalPages,
  totalLaunches,
  currentPage,
  currentFilter,
  pending,
  error,
  refresh,
  setFilter,
  nextPage,
  prevPage,
  goToPage,
} = useSpaceXLaunches();

// Key for re-rendering when query params change
const pageKey = computed(() => `${route.query.filter || 'all'}-${route.query.page || '1'}`);

useHead({
  title: 'SpaceX Launch Explorer - Browse All Launches',
});
</script>

<template>
  <NuxtLayout>
    <div :key="pageKey" class="space-y-8">
      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold text-slate-900 dark:text-white">
            SpaceX Launches
          </h2>
          <p v-if="!pending && !error" class="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {{ totalLaunches }} launches found
          </p>
        </div>
        
        <!-- Filters -->
        <LaunchFilters
          :current-filter="currentFilter"
          :disabled="pending"
          @update:filter="setFilter"
        />
      </div>

      <!-- Error State -->
      <ErrorMessage
        v-if="error"
        message="Unable to load SpaceX launches right now."
        :error-details="error.message"
        @retry="refresh"
      />

      <!-- Loading State - Skeleton Grid -->
      <div
        v-else-if="pending"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        <LaunchCardSkeleton v-for="n in 12" :key="n" />
      </div>

      <!-- Empty State -->
      <EmptyState v-else-if="launches.length === 0" />

      <!-- Launch Grid -->
      <TransitionGroup
        v-else
        name="list"
        tag="div"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        <LaunchCard
          v-for="launch in launches"
          :key="launch.id"
          :launch="launch"
        />
      </TransitionGroup>

      <!-- Pagination -->
      <PaginationControls
        v-if="!error && totalPages > 1"
        :current-page="currentPage"
        :total-pages="totalPages"
        :disabled="pending"
        @prev="prevPage"
        @next="nextPage"
        @go-to="goToPage"
      />
    </div>
  </NuxtLayout>
</template>

<style scoped>
.list-move,
.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

.list-leave-active {
  position: absolute;
}
</style>
