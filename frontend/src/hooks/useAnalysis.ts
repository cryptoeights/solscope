import { useQuery } from '@tanstack/react-query';
import { analyzeAddress } from '@/lib/api';

export function useAnalysis(address: string | null) {
  return useQuery({
    queryKey: ['analysis', address],
    queryFn: () => analyzeAddress(address!),
    enabled: !!address,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
}
