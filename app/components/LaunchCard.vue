<script setup lang="ts">
import type { Launch } from '~/types/launch';

interface Props {
  launch: Launch;
}

const props = defineProps<Props>();

const formattedDate = computed(() => {
  return new Date(props.launch.date_utc).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
});

const statusColor = computed(() => {
  if (props.launch.upcoming) return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
  if (props.launch.success) return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
  return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
});

const statusText = computed(() => {
  if (props.launch.upcoming) return 'Upcoming';
  if (props.launch.success) return 'Success';
  return 'Failed';
});

// Prefer Flickr images (actual rocket photos) over mission patches
const mainImage = computed(() => {
  const flickrImages = props.launch.links.flickr.original;
  if (flickrImages && flickrImages.length > 0) {
    return { src: flickrImages[0], type: 'photo' };
  }
  const patch = props.launch.links.patch.small || props.launch.links.patch.large;
  if (patch) {
    return { src: patch, type: 'patch' };
  }
  return null;
});

// Calculate days until launch for upcoming missions
const daysUntilLaunch = computed(() => {
  if (!props.launch.upcoming) return null;
  const launchDate = new Date(props.launch.date_utc);
  const now = new Date();
  const diffTime = launchDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});
</script>

<template>
  <NuxtLink
    :to="`/launches/${launch.id}`"
    class="group block bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600"
  >
    <!-- Image Section -->
    <div class="relative h-48 bg-slate-100 dark:bg-slate-700 flex items-center justify-center overflow-hidden">
      <!-- Actual rocket photo -->
      <img
        v-if="mainImage?.type === 'photo'"
        :src="mainImage.src"
        :alt="`${launch.name} launch photo`"
        class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        loading="lazy"
      />
      <!-- Mission patch fallback -->
      <img
        v-else-if="mainImage?.type === 'patch'"
        :src="mainImage.src"
        :alt="`${launch.name} mission patch`"
        class="h-32 w-32 object-contain group-hover:scale-110 transition-transform duration-300"
        loading="lazy"
      />
      <!-- Upcoming launch placeholder -->
      <div v-else-if="launch.upcoming" class="flex flex-col items-center justify-center text-center p-4">
        <div class="w-16 h-16 mb-3 text-blue-500 dark:text-blue-400">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.59 14.37a6 6 0 0 1-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 0 0 6.16-12.12A14.98 14.98 0 0 0 9.631 8.41m5.96 5.96a14.926 14.926 0 0 1-5.841 2.58m-.119-8.54a6 6 0 0 0-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 0 0-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 0 1-2.448-2.448 14.9 14.9 0 0 1 .06-.312m-2.24 2.39a4.493 4.493 0 0 0-1.757 4.306 4.493 4.493 0 0 0 4.306-1.758M16.5 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z" />
          </svg>
        </div>
        <p v-if="daysUntilLaunch !== null && daysUntilLaunch > 0" class="text-2xl font-bold text-blue-600 dark:text-blue-400">
          T-{{ daysUntilLaunch }}
        </p>
        <p v-else-if="daysUntilLaunch !== null && daysUntilLaunch <= 0" class="text-lg font-bold text-blue-600 dark:text-blue-400">
          Launching Soon!
        </p>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">days until launch</p>
      </div>
      <!-- No image placeholder for past launches -->
      <div v-else class="text-slate-400 dark:text-slate-500">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-16 h-16">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.59 14.37a6 6 0 0 1-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 0 0 6.16-12.12A14.98 14.98 0 0 0 9.631 8.41m5.96 5.96a14.926 14.926 0 0 1-5.841 2.58m-.119-8.54a6 6 0 0 0-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 0 0-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 0 1-2.448-2.448 14.9 14.9 0 0 1 .06-.312m-2.24 2.39a4.493 4.493 0 0 0-1.757 4.306 4.493 4.493 0 0 0 4.306-1.758M16.5 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z" />
        </svg>
      </div>
      
      <!-- Flight Number Badge -->
      <span class="absolute top-3 left-3 px-2 py-1 bg-slate-900/80 text-white text-xs font-mono rounded">
        #{{ launch.flight_number }}
      </span>
      
      <!-- Status Badge -->
      <span :class="[statusColor, 'absolute top-3 right-3 px-2 py-1 text-xs font-semibold rounded']">
        {{ statusText }}
      </span>
    </div>

    <!-- Content Section -->
    <div class="p-4">
      <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
        {{ launch.name }}
      </h3>
      
      <p class="text-sm text-slate-500 dark:text-slate-400 mb-3">
        {{ formattedDate }}
      </p>
      
      <p v-if="launch.details" class="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
        {{ launch.details }}
      </p>
      <p v-else class="text-sm text-slate-400 dark:text-slate-500 italic">
        No details available
      </p>
    </div>
  </NuxtLink>
</template>
