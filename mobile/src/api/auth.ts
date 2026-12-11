// Authentication API Service
import { apiRequest, setAuthToken } from './client';

export interface AdminUser {
  id: number;
  username: string;
  role: string;
}

export interface AdminStats {
  total_products: number;
  total_brands: number;
  categories: string[];
}

export interface LoginResponse {
  success: boolean;
  token: string;
  user: AdminUser;
  message?: string;
}

export async function loginAdmin(username: string, password: string): Promise<LoginResponse> {
  const result = await apiRequest<LoginResponse>('/api/auth.php?action=login', {
    method: 'POST',
    body: { username, password },
  });

  if (result.success && result.token) {
    await setAuthToken(result.token);
  }
  return result;
}

export async function fetchAdminProfile(): Promise<{
  authenticated: boolean;
  user: AdminUser;
  stats: AdminStats;
}> {
  return await apiRequest('/api/auth.php?action=me');
}

export async function changeAdminPassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
  return await apiRequest('/api/auth.php?action=change_password', {
    method: 'POST',
    body: {
      current_password: currentPassword,
      new_password: newPassword,
    },
  });
}

export async function logoutAdmin(): Promise<void> {
  await setAuthToken(null);
}
