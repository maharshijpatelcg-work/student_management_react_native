import {
  getAccessToken,
  removeAccessToken,
} from './token-storage';

export type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
  errors?: Array<{
    field: string;
    message: string;
  }>;
};

export class ApiError extends Error {
  status: number;
  errors?: ApiEnvelope<unknown>['errors'];

  constructor(
    message: string,
    status: number,
    errors?: ApiEnvelope<unknown>['errors']
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

type ApiRequestOptions = Omit<RequestInit, 'headers'> & {
  auth?: boolean;
  headers?: Record<string, string>;
};

export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<ApiEnvelope<T>> {
  const baseURL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');

  if (!baseURL) {
    throw new Error('EXPO_PUBLIC_API_URL is not configured.');
  }

  const {
    auth = true,
    headers: customHeaders,
    ...fetchOptions
  } = options;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...customHeaders,
  };

  if (fetchOptions.body) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = await getAccessToken();

    if (!token) {
      throw new ApiError('Please log in to continue.', 401);
    }

    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(
    `${baseURL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`,
    {
      ...fetchOptions,
      headers,
    }
  );

  let result: ApiEnvelope<T>;

  try {
    result = await response.json();
  } catch {
    throw new ApiError(
      'The server returned an invalid response.',
      response.status
    );
  }

  if (!response.ok || !result.success) {
    if (response.status === 401 && auth) {
      await removeAccessToken();
    }

    throw new ApiError(
      result.message || 'Something went wrong.',
      response.status,
      result.errors
    );
  }

  return result;
}