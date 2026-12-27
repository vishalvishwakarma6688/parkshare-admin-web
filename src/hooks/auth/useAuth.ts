import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/api';
import { ADMIN_ROLES } from '@/constants';
import { useAuthStore } from '@/store';

export const useSendOtp = () =>
  useMutation({
    mutationFn: (payload: string | { phone: string; purpose?: 'LOGIN' | 'PHONE_CHANGE' }) =>
      typeof payload === 'string'
        ? authApi.sendOtp(payload, 'LOGIN')
        : authApi.sendOtp(payload.phone, payload.purpose ?? 'LOGIN'),
  });

export const useUpdateAdminProfile = () => {
  const updateUser = useAuthStore((s) => s.updateUser);
  return useMutation({
    mutationFn: (payload: { name?: string; email?: string; language?: 'en' | 'hi' }) =>
      authApi.updateMe(payload),
    onSuccess: (res) => updateUser(res.data),
  });
};

export const useChangeAdminPhone = () => {
  const updateUser = useAuthStore((s) => s.updateUser);
  return useMutation({
    mutationFn: ({ newPhone, otp }: { newPhone: string; otp: string }) =>
      authApi.changePhone(newPhone, otp),
    onSuccess: (res) => updateUser(res.data),
  });
};

export const useVerifyAdminOtp = () => {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: ({ phone, otp }: { phone: string; otp: string }) => authApi.verifyOtp(phone, otp),
    onSuccess: (res) => {
      if (!(ADMIN_ROLES as readonly string[]).includes(res.data.user.role)) {
        throw new Error(`Access denied. Role "${res.data.user.role}" cannot access Operations Console.`);
      }
      setSession(res.data.user, res.data.tokens);
    },
  });
};

export const useLogout = () => {
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const clearSession = useAuthStore((s) => s.clearSession);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(refreshToken),
    onSettled: () => {
      clearSession();
      queryClient.clear();
    },
  });
};
