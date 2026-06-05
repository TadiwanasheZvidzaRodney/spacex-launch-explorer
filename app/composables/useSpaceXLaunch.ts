import type { Launch } from '~/types/launch';

const API_BASE_URL = 'https://api.spacexdata.com/v4/launches';

export const useSpaceXLaunch = (id: Ref<string> | string) => {
  const launchId = toRef(id);
  
  const { data, pending, error, refresh } = useAsyncData<Launch>(
    () => `launch-${launchId.value}`,
    () => $fetch<Launch>(`${API_BASE_URL}/${launchId.value}`),
    { watch: [launchId] }
  );

  return {
    launch: data,
    pending,
    error,
    refresh,
  };
};
