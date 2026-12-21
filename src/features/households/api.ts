import type { Role } from '@/features/auth/api';
import { apiClient } from '@/lib/api';

export interface HouseholdMember {
  userId: string;
  email: string;
  role: Role;
}

export interface HouseholdInvite {
  token: string;
  expiresAt: string;
}

export interface JoinResult {
  householdId: string;
}

export function fetchMembers(): Promise<{ members: HouseholdMember[] }> {
  return apiClient<{ members: HouseholdMember[] }>('/api/v1/households/members');
}

export function createInvite(email: string): Promise<HouseholdInvite> {
  return apiClient<HouseholdInvite>('/api/v1/households/invites', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function joinHousehold(token: string): Promise<JoinResult> {
  return apiClient<JoinResult>('/api/v1/households/join', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
}
