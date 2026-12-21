import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createInvite, fetchMembers, joinHousehold } from './api';

export const householdKeys = {
  members: ['households', 'members'] as const,
};

export function useMembers() {
  return useQuery({
    queryKey: householdKeys.members,
    queryFn: fetchMembers,
  });
}

export function useCreateInvite() {
  return useMutation({
    mutationFn: (email: string) => createInvite(email),
  });
}

export function useJoinHousehold() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => joinHousehold(token),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: householdKeys.members });
      void queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });
}
