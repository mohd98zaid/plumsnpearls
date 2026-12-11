// Brands API Service
import { apiRequest } from './client';

export interface Brand {
  id: number;
  name: string;
  logo_path: string;
  created_at?: string;
}

export async function fetchBrands(): Promise<Brand[]> {
  return await apiRequest<Brand[]>('/api/brands.php');
}

export async function createBrand(data: {
  name: string;
  logoUri: string;
}): Promise<{ id: number; success: boolean }> {
  const formData = new FormData();
  formData.append('name', data.name);

  const filename = data.logoUri.split('/').pop() || 'logo.png';
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : 'image/png';

  formData.append('logo', {
    uri: data.logoUri,
    name: filename,
    type,
  } as any);

  return await apiRequest<{ id: number; success: boolean }>('/api/brands.php', {
    method: 'POST',
    body: formData,
    isFormData: true,
  });
}

export async function deleteBrand(id: number): Promise<{ success: boolean }> {
  return await apiRequest<{ success: boolean }>(`/api/brands.php?id=${id}`, {
    method: 'DELETE',
  });
}
