<script setup lang="ts">
interface Props {
  message?: string;
  errorDetails?: string;
}

const props = withDefaults(defineProps<Props>(), {
  message: 'Something went wrong. Please try again.',
  errorDetails: '',
});

const emit = defineEmits<{
  retry: [];
}>();
</script>

<template>
  <div class="flex flex-col items-center justify-center p-8 text-center bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
    <div class="w-16 h-16 mb-4 text-red-500">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
      </svg>
    </div>
    
    <h3 class="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">
      {{ props.message }}
    </h3>
    
    <p v-if="props.errorDetails" class="text-sm text-red-600 dark:text-red-400 mb-4 font-mono bg-red-100 dark:bg-red-900/40 px-3 py-1 rounded">
      {{ props.errorDetails }}
    </p>
    
    <button
      @click="emit('retry')"
      class="mt-4 px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors duration-200 flex items-center gap-2"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
      </svg>
      Retry
    </button>
  </div>
</template>
