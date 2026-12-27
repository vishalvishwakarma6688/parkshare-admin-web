import axios from 'axios';
import type { ApiErrorPayload } from '@/types';

export const getErrorMessage = (error: unknown, fallback = 'Request failed. Please try again.'): string => {
  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    const data = error.response?.data;
    if (data?.errors && data.errors.length > 0) return data.errors[0].message;
    if (data?.message) return data.message;
    if (!error.response) return 'Cannot reach ParkShare API server.';
  }
  if (error instanceof Error) return error.message;
  return fallback;
};
