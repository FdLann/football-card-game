export function simulateMatchSkeleton(seed: string): { seed: string; status: string } {
  return {
    seed,
    status: 'MATCH_ENGINE_SKELETON_READY',
  };
}
