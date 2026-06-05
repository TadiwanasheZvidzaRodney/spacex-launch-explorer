<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900">
    <!-- Header -->
    <header class="bg-white dark:bg-slate-800 shadow-sm border-b border-slate-200 dark:border-slate-700">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <NuxtLink to="/" class="flex items-center gap-3 group">
          <img 
            src="/spacexlogo.png" 
            alt="SpaceX Logo" 
            class="h-20 w-40"
          />
          <div>
            <h1 class="text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              SpaceX Launch Explorer
            </h1>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Explore past and upcoming missions
            </p>
          </div>
        </NuxtLink>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 mt-auto">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <p class="text-center text-sm text-slate-500 dark:text-slate-400">
          Data provided by the <a href="https://github.com/r-spacex/SpaceX-API" target="_blank" rel="noopener" class="text-blue-600 hover:underline">SpaceX API</a>
        </p>
      </div>
    </footer>
  </div>
</template>
