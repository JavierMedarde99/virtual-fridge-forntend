import { apiClient } from '@/lib/api';

export type Role = 'owner' | 'member';

export interface Me {
  user: {
    id: string;
    email: string;
    name: string;
  };
  household: {
    id: string;
    name: string;
  };
  role: Role;
}

export interface SignInInput {
  email: string;
  password: string;
}

export interface SignUpInput {
  email: string;
  password: string;
  name: string;
}

export function getMe(): Promise<Me> {
  return apiClient<Me>('/api/v1/me');
}

export function signIn(input: SignInInput): Promise<unknown> {
  return apiClient('/api/auth/sign-in/email', {
    method: 'POST',
    body: JSON.stringify({ ...input, rememberMe: true }),
  });
}

export function signUp(input: SignUpInput): Promise<unknown> {
  return apiClient('/api/auth/sign-up/email', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function signOut(): Promise<unknown> {
  return apiClient('/api/auth/sign-out', { method: 'POST' });
}
