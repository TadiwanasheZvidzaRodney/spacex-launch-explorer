import type { Launch } from '~/types/launch';

const API_BASE_URL = 'https://api.spacexdata.com/v4/launches';

export const useSpaceXLaunch = (id: string) => {
  const { data, pending, error, refresh } = useAsyncData<Launch>(
    `launch-${id}`,
    () => $fetch<Launch>(`${API_BASE_URL}/${id}`)
  );

  return {
    launch: data,
    pending,
    error,
    refresh,
  };
};
