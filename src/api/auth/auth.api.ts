import { API_ENDPOINTS } from '@/constants';
import type { AdminUser, ApiResponse, AuthTokens } from '@/types';
import { apiClient } from '../client';

export const authApi = {
  sendOtp: async (phone: string, purpose: 'LOGIN' | 'PHONE_CHANGE' = 'LOGIN') => {
    const res = await apiClient.post<ApiResponse<{ phone: string; devOtp?: string }>>(
      API_ENDPOINTS.AUTH.SEND_OTP,
      { phone, purpose }
    );
    return res.data;
  },

  verifyOtp: async (phone: string, otp: string) => {
    const res = await apiClient.post<ApiResponse<{ user: AdminUser; tokens: AuthTokens }>>(
      API_ENDPOINTS.AUTH.VERIFY_OTP,
      { phone, otp, platform: 'web', deviceId: 'admin-web-console' }
    );
    return res.data;
  },

  updateMe: async (payload: { name?: string; email?: string; language?: 'en' | 'hi' }) => {
    const res = await apiClient.put<ApiResponse<AdminUser>>(API_ENDPOINTS.ME.PROFILE, payload);
    return res.data;
  },

  changePhone: async (newPhone: string, otp: string) => {
    const res = await apiClient.post<ApiResponse<AdminUser>>(API_ENDPOINTS.AUTH.CHANGE_PHONE, {
      newPhone,
      otp,
    });
    return res.data;
  },

  logout: async (refreshToken?: string | null) => {
    const res = await apiClient.post<ApiResponse<{ loggedOut: string }>>(
      API_ENDPOINTS.AUTH.LOGOUT,
      { refreshToken: refreshToken ?? undefined }
    );
    return res.data;
  },
};
