import axios, { AxiosError } from 'axios';
import { ApiErrorResponse } from '../types/weather';

const baseURL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
  },
});

export function extractApiErrorMessage(error: unknown): string {
  if (axios.isCancel(error)) {
    return 'Request cancelled';
  }

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorResponse>;

    if (axiosError.code === 'ECONNABORTED') {
      return 'The request timed out. Please try again.';
    }

    if (!axiosError.response) {
      return 'Unable to reach the weather server. Please check your connection.';
    }

    const payload = axiosError.response.data;
    if (payload?.message) {
      if (Array.isArray(payload.message) && payload.message.length > 0) {
        return payload.message[0];
      }
      if (typeof payload.message === 'string') {
        return payload.message;
      }
    }

    return `Server error (${axiosError.response.status}). Please try again.`;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unexpected error occurred.';
}
