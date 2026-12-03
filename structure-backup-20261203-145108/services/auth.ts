import { apiRequest } from './api';
import { saveAccessToken } from './token-storage';

export type Institute = {
  id: string;
  name: string;
  slug: string;
};

export type AuthUser = {
  id: string;
  fullName: string;
  email: string;
  roles: string[];
  institute: Institute;
};

export type AuthSession = {
  token: string;
  user: AuthUser;
};

export type LoginCredentials = {
  instituteSlug: string;
  email: string;
  password: string;
};

export type RegisterCredentials = {
  instituteName: string;
  instituteSlug: string;
  ownerName: string;
  email: string;
  password: string;
};

export async function login(
  credentials: LoginCredentials
): Promise<AuthSession> {
  const response = await apiRequest<AuthSession>('/auth/login', {
    method: 'POST',
    auth: false,
    body: JSON.stringify(credentials),
  });

  await saveAccessToken(response.data.token);

  return response.data;
}

export async function registerInstitute(
  credentials: RegisterCredentials
): Promise<AuthSession> {
  const response = await apiRequest<AuthSession>('/auth/register', {
    method: 'POST',
    auth: false,
    body: JSON.stringify(credentials),
  });

  await saveAccessToken(response.data.token);

  return response.data;
}

export async function getCurrentUser(): Promise<AuthUser> {
  const response = await apiRequest<{ user: AuthUser }>('/auth/me');

  return response.data.user;
}