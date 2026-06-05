<script setup lang="ts">
const route = useRoute();
const router = useRouter();
const launchId = computed(() => route.params.id as string);

// Go back using browser history to preserve filters and page
const goBack = () => {
  // Check if there's history to go back to
  if (window.history.length > 1) {
    router.back();
  } else {
    // Fallback to home if no history
    router.push('/');
  }
};

const { launch, pending, error, refresh } = useSpaceXLaunch(launchId);

// Fetch rocket details - use the actual rocket ID from launch data
const { data: rocket } = useAsyncData(
  () => `rocket-${launch.value?.rocket}`,
  async () => {
    if (!launch.value?.rocket) return null;
    return $fetch<{ name: string; description: string; flickr_images: string[] }>(
      `https://api.spacexdata.com/v4/rockets/${launch.value.rocket}`
    );
  },
  { watch: [() => launch.value?.rocket] }
);

// Fetch launchpad details - use the actual launchpad ID from launch data
const { data: launchpad } = useAsyncData(
  () => `launchpad-${launch.value?.launchpad}`,
  async () => {
    if (!launch.value?.launchpad) return null;
    return $fetch<{ name: string; full_name: string; locality: string; region: string }>(
      `https://api.spacexdata.com/v4/launchpads/${launch.value.launchpad}`
    );
  },
  { watch: [() => launch.value?.launchpad] }
);

const formattedDate = computed(() => {
  if (!launch.value) return '';
  return new Date(launch.value.date_utc).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  });
});

const statusColor = computed(() => {
  if (!launch.value) return '';
  if (launch.value.upcoming) return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
  if (launch.value.success) return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
  return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
});

const statusText = computed(() => {
  if (!launch.value) return '';
  if (launch.value.upcoming) return 'Upcoming';
  if (launch.value.success) return 'Success';
  return 'Failed';
});

const patchImage = computed(() => {
  if (!launch.value) return null;
  return launch.value.links.patch.large || launch.value.links.patch.small;
});

const flickrImages = computed(() => {
  if (!launch.value) return [];
  return launch.value.links.flickr.original || [];
});

// Check if this launch has its own unique photos
const hasLaunchPhotos = computed(() => flickrImages.value.length > 0);

// Hero image - ONLY show for past launches with actual photos
// Upcoming launches should NOT show generic rocket images
const heroImage = computed(() => {
  // Only show hero for launches with their own Flickr photos
  if (hasLaunchPhotos.value) {
    return { src: flickrImages.value[0], type: 'photo' };
  }
  return null;
});

// Gallery images - only launch-specific photos
const galleryImages = computed(() => {
  if (flickrImages.value.length > 1) {
    return flickrImages.value.slice(1);
  }
  return [];
});

// Rocket stock images - ONLY for past launches without photos
// Don't show for upcoming launches
const rocketImages = computed(() => {
  // Don't show generic rocket images for upcoming launches
  if (launch.value?.upcoming) return [];
  
  if (!rocket.value?.flickr_images?.length) return [];
  
  // For past launches without their own photos, show rocket images
  if (!hasLaunchPhotos.value) {
    return rocket.value.flickr_images;
  }
  return [];
});

const externalLinks = computed(() => {
  if (!launch.value) return [];
  const links = [];
  
  if (launch.value.links.webcast) {
    links.push({ label: 'Watch Webcast', url: launch.value.links.webcast, icon: 'video' });
  }
  if (launch.value.links.article) {
    links.push({ label: 'Read Article', url: launch.value.links.article, icon: 'article' });
  }
  if (launch.value.links.wikipedia) {
    links.push({ label: 'Wikipedia', url: launch.value.links.wikipedia, icon: 'wiki' });
  }
  if (launch.value.links.presskit) {
    links.push({ label: 'Press Kit', url: launch.value.links.presskit, icon: 'press' });
  }
  if (launch.value.links.reddit.launch) {
    links.push({ label: 'Reddit Thread', url: launch.value.links.reddit.launch, icon: 'reddit' });
  }
  
  return links;
});

// Core landing info
const coreInfo = computed(() => {
  if (!launch.value?.cores?.length) return null;
  const core = launch.value.cores[0];
  if (!core) return null;
  return {
    reused: core.reused,
    flight: core.flight,
    landingAttempt: core.landing_attempt,
    landingSuccess: core.landing_success,
    landingType: core.landing_type,
  };
});

// Calculate days until launch for upcoming missions
const daysUntilLaunch = computed(() => {
  if (!launch.value?.upcoming) return null;
  const launchDate = new Date(launch.value.date_utc);
  const now = new Date();
  const diffTime = launchDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

useHead({
  title: computed(() => launch.value ? `${launch.value.name} - SpaceX Launch Explorer` : 'Loading...'),
});
</script>

<template>
  <NuxtLayout>
    <div :key="launchId" class="space-y-8">
      <!-- Back Button - uses browser history to preserve filters/page -->
      <button
        @click="goBack"
        class="inline-flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
        </svg>
        Back to launches
      </button>

      <!-- Error State -->
      <ErrorMessage
        v-if="error"
        message="Unable to load launch details."
        :error-details="error.message"
        @retry="refresh"
      />

      <!-- Loading State -->
      <LaunchDetailSkeleton v-else-if="pending" />

      <!-- Launch Details -->
      <template v-else-if="launch">
        <!-- Hero Image Banner -->
        <div v-if="heroImage" class="relative rounded-xl overflow-hidden shadow-lg">
          <img
            :src="heroImage.src"
            :alt="`${launch.name} ${heroImage.type === 'rocket' ? 'rocket' : 'launch'}`"
            class="w-full h-64 sm:h-80 md:h-96 lg:h-[500px] object-cover"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
          <!-- Label for rocket stock image -->
          <div v-if="heroImage.type === 'rocket'" class="absolute top-4 left-4">
            <span class="px-3 py-1 bg-blue-600/80 backdrop-blur-sm text-white text-xs font-medium rounded">
              {{ rocket?.name }} Preview
            </span>
          </div>
          <div class="absolute bottom-0 left-0 right-0 p-6 text-white">
            <div class="flex flex-wrap items-center gap-3 mb-3">
              <span class="px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-sm font-mono rounded">
                Flight #{{ launch.flight_number }}
              </span>
              <span :class="[statusColor, 'px-3 py-1 text-sm font-semibold rounded']">
                {{ statusText }}
              </span>
            </div>
            <h1 class="text-3xl md:text-4xl font-bold mb-2">
              {{ launch.name }}
            </h1>
            <p class="text-lg text-white/80">
              {{ formattedDate }}
            </p>
          </div>
        </div>

        <!-- Info Section (with or without hero) -->
        <div class="bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden">
          <div class="md:flex">
            <!-- Mission Patch - only show if no hero image OR always show patch beside details -->
            <div class="md:w-1/3 bg-slate-100 dark:bg-slate-700 flex items-center justify-center p-8">
              <img
                v-if="patchImage"
                :src="patchImage"
                :alt="`${launch.name} mission patch`"
                class="w-48 h-48 object-contain"
              />
              <div v-else class="w-48 h-48 flex items-center justify-center text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1" stroke="currentColor" class="w-24 h-24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.59 14.37a6 6 0 0 1-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 0 0 6.16-12.12A14.98 14.98 0 0 0 9.631 8.41m5.96 5.96a14.926 14.926 0 0 1-5.841 2.58m-.119-8.54a6 6 0 0 0-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 0 0-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 0 1-2.448-2.448 14.9 14.9 0 0 1 .06-.312m-2.24 2.39a4.493 4.493 0 0 0-1.757 4.306 4.493 4.493 0 0 0 4.306-1.758M16.5 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z" />
                </svg>
              </div>
            </div>

            <!-- Mission Info -->
            <div class="p-6 md:p-8 md:w-2/3">
              <!-- Show title here only if no hero image -->
              <template v-if="!heroImage">
                <div class="flex flex-wrap items-center gap-3 mb-4">
                  <span class="px-3 py-1 bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-200 text-sm font-mono rounded">
                    Flight #{{ launch.flight_number }}
                  </span>
                  <span :class="[statusColor, 'px-3 py-1 text-sm font-semibold rounded']">
                    {{ statusText }}
                  </span>
                </div>

                <h1 class="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                  {{ launch.name }}
                </h1>

                <p class="text-lg text-slate-500 dark:text-slate-400 mb-6">
                  {{ formattedDate }}
                </p>
              </template>

              <h2 v-if="heroImage" class="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                Mission Details
              </h2>

              <div v-if="launch.details" class="prose dark:prose-invert max-w-none mb-6">
                <p class="text-slate-600 dark:text-slate-300">
                  {{ launch.details }}
                </p>
              </div>

              <!-- Launch Stats Grid -->
              <div class="grid grid-cols-2 gap-4 mb-6">
                <!-- Countdown for upcoming launches -->
                <div v-if="launch.upcoming" class="col-span-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 text-center">
                  <p class="text-xs text-blue-600 dark:text-blue-400 uppercase tracking-wide mb-1">Launch Countdown</p>
                  <p v-if="daysUntilLaunch !== null && daysUntilLaunch > 0" class="text-3xl font-bold text-blue-600 dark:text-blue-400">
                    T-{{ daysUntilLaunch }} days
                  </p>
                  <p v-else-if="daysUntilLaunch !== null && daysUntilLaunch === 0" class="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    Launching Today!
                  </p>
                  <p v-else class="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    Coming Soon
                  </p>
                  <p class="text-sm text-blue-500 dark:text-blue-300 mt-1">{{ formattedDate }}</p>
                </div>

                <!-- Rocket -->
                <div v-if="rocket" class="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                  <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Rocket</p>
                  <p class="text-lg font-semibold text-slate-900 dark:text-white">{{ rocket.name }}</p>
                </div>

                <!-- Launchpad -->
                <div v-if="launchpad" class="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                  <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Launch Site</p>
                  <p class="text-lg font-semibold text-slate-900 dark:text-white">{{ launchpad.name }}</p>
                  <p class="text-sm text-slate-500 dark:text-slate-400">{{ launchpad.locality }}, {{ launchpad.region }}</p>
                </div>

                <!-- Booster Info - For upcoming, show planned reuse; for past, show actual -->
                <div v-if="coreInfo && !launch.upcoming" class="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                  <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Booster</p>
                  <p class="text-lg font-semibold text-slate-900 dark:text-white">
                    {{ coreInfo.reused ? 'Reused' : 'New' }}
                    <span v-if="coreInfo.flight" class="text-slate-500 dark:text-slate-400 text-sm">(Flight {{ coreInfo.flight }})</span>
                  </p>
                </div>

                <!-- Planned Booster for upcoming -->
                <div v-if="coreInfo && launch.upcoming" class="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                  <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Planned Booster</p>
                  <p class="text-lg font-semibold text-slate-900 dark:text-white">
                    {{ coreInfo.reused ? 'Reused' : 'New' }}
                    <span v-if="coreInfo.flight" class="text-slate-500 dark:text-slate-400 text-sm">(Flight {{ coreInfo.flight }})</span>
                  </p>
                </div>

                <!-- Landing - Only show for past launches -->
                <div v-if="!launch.upcoming && coreInfo && coreInfo.landingAttempt !== null" class="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                  <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Landing</p>
                  <p class="text-lg font-semibold" :class="coreInfo?.landingSuccess ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'">
                    {{ coreInfo?.landingAttempt ? (coreInfo?.landingSuccess ? 'Success' : 'Failed') : 'No Attempt' }}
                  </p>
                  <p v-if="coreInfo?.landingType" class="text-sm text-slate-500 dark:text-slate-400">{{ coreInfo.landingType }}</p>
                </div>

                <!-- Planned Landing for upcoming -->
                <div v-if="launch.upcoming && coreInfo?.landingType" class="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                  <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Planned Landing</p>
                  <p class="text-lg font-semibold text-blue-600 dark:text-blue-400">
                    {{ coreInfo.landingType }}
                  </p>
                  <p class="text-sm text-slate-500 dark:text-slate-400">Recovery Planned</p>
                </div>

                <!-- Crew -->
                <div v-if="launch.crew && launch.crew.length > 0" class="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                  <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">{{ launch.upcoming ? 'Crew Assigned' : 'Crew' }}</p>
                  <p class="text-lg font-semibold text-slate-900 dark:text-white">{{ launch.crew.length }} astronaut{{ launch.crew.length > 1 ? 's' : '' }}</p>
                </div>

                <!-- Payloads -->
                <div v-if="launch.payloads && launch.payloads.length > 0" class="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                  <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">{{ launch.upcoming ? 'Planned Payloads' : 'Payloads' }}</p>
                  <p class="text-lg font-semibold text-slate-900 dark:text-white">{{ launch.payloads.length }} payload{{ launch.payloads.length > 1 ? 's' : '' }}</p>
                </div>

                <!-- Mission Status for past launches -->
                <div v-if="!launch.upcoming" class="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                  <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Mission Status</p>
                  <p class="text-lg font-semibold" :class="launch.success ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'">
                    {{ launch.success ? 'Successful' : 'Failed' }}
                  </p>
                </div>
              </div>

              <!-- Rocket Description -->
              <div v-if="rocket?.description && !launch.details" class="prose dark:prose-invert max-w-none">
                <p class="text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">About the {{ rocket.name }}</p>
                <p class="text-slate-600 dark:text-slate-300">
                  {{ rocket.description }}
                </p>
              </div>

              <!-- Failure Info - Only for past failed launches -->
              <div
                v-if="!launch.upcoming && launch.failures && launch.failures.length > 0"
                class="mt-6 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800"
              >
                <h3 class="font-semibold text-red-800 dark:text-red-200 mb-2">Failure Details</h3>
                <ul class="space-y-1">
                  <li
                    v-for="(failure, index) in launch.failures"
                    :key="index"
                    class="text-sm text-red-700 dark:text-red-300"
                  >
                    {{ failure.reason }}
                    <span v-if="failure.altitude" class="text-red-500">
                      (at {{ failure.altitude }}km altitude)
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- External Links -->
        <div
          v-if="externalLinks.length > 0"
          class="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6"
        >
          <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Links & Resources
          </h2>
          <div class="flex flex-wrap gap-3">
            <a
              v-for="link in externalLinks"
              :key="link.url"
              :href="link.url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
              {{ link.label }}
            </a>
          </div>
        </div>

        <!-- Photo Gallery - Launch specific photos -->
        <div
          v-if="galleryImages.length > 0"
          class="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6"
        >
          <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Mission Photos
          </h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <a
              v-for="(image, index) in galleryImages"
              :key="index"
              :href="image"
              target="_blank"
              rel="noopener noreferrer"
              class="group relative overflow-hidden rounded-lg aspect-video bg-slate-200 dark:bg-slate-700"
            >
              <img
                :src="image"
                :alt="`${launch.name} photo ${index + 2}`"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
              <div class="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                </svg>
              </div>
            </a>
          </div>
        </div>

        <!-- Rocket Images - Generic rocket photos (shown when no mission photos) -->
        <div
          v-if="rocketImages.length > 0"
          class="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6"
        >
          <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-1">
            {{ rocket?.name }} Gallery
          </h2>
          <p class="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Stock photos of the {{ rocket?.name }} rocket used in this mission
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <a
              v-for="(image, index) in rocketImages"
              :key="index"
              :href="image"
              target="_blank"
              rel="noopener noreferrer"
              class="group relative overflow-hidden rounded-lg aspect-video bg-slate-200 dark:bg-slate-700"
            >
              <img
                :src="image"
                :alt="`${rocket?.name} photo ${index + 1}`"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
              <div class="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                </svg>
              </div>
            </a>
          </div>
        </div>
      </template>
    </div>
  </NuxtLayout>
</template>
