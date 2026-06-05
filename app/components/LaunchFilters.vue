<script setup lang="ts">
import type { LaunchFilter } from '~/types/launch';

interface Props {
  currentFilter: LaunchFilter;
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
});

const emit = defineEmits<{
  'update:filter': [filter: LaunchFilter];
}>();

const filters: { value: LaunchFilter; label: string; color?: string }[] = [
  { value: 'all', label: 'All Launches' },
  { value: 'past', label: 'Past' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'success', label: 'Successful' },
  { value: 'failed', label: 'Failed' },
];
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <button
      v-for="filter in filters"
      :key="filter.value"
      @click="emit('update:filter', filter.value)"
      :disabled="props.disabled"
      :class="[
        'px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200',
        props.currentFilter === filter.value
          ? 'bg-blue-600 text-white shadow-md'
          : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600',
        props.disabled && 'opacity-50 cursor-not-allowed',
      ]"
    >
      {{ filter.label }}
    </button>
  </div>
</template>
