// Products API Service
import { apiRequest } from './client';

export interface Product {
  id: number;
  name: string;
  category: string;
  description: string;
  image_path: string;
  created_at?: string;
}

export async function fetchProducts(category?: string, query?: string): Promise<Product[]> {
  const params = new URLSearchParams();
  if (category && category.toLowerCase() !== 'all') {
    params.append('category', category);
  }
  if (query && query.trim()) {
    params.append('q', query.trim());
  }

  const queryStr = params.toString() ? `?${params.toString()}` : '';
  return await apiRequest<Product[]>(`/api/products.php${queryStr}`);
}

export async function fetchProductById(id: number): Promise<Product> {
  return await apiRequest<Product>(`/api/products.php?id=${id}`);
}

export async function createProduct(data: {
  name: string;
  category: string;
  description: string;
  imageUri: string;
}): Promise<{ id: number; success: boolean }> {
  const formData = new FormData();
  formData.append('name', data.name);
  formData.append('category', data.category);
  formData.append('description', data.description);

  const filename = data.imageUri.split('/').pop() || 'product.jpg';
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : 'image/jpeg';

  // React Native multipart image upload structure
  formData.append('image', {
    uri: data.imageUri,
    name: filename,
    type,
  } as any);

  return await apiRequest<{ id: number; success: boolean }>('/api/products.php', {
    method: 'POST',
    body: formData,
    isFormData: true,
  });
}

export async function updateProduct(
  id: number,
  data: {
    name: string;
    category: string;
    description: string;
    imageUri?: string | null;
  }
): Promise<{ success: boolean }> {
  const formData = new FormData();
  formData.append('id', id.toString());
  formData.append('name', data.name);
  formData.append('category', data.category);
  formData.append('description', data.description);

  if (data.imageUri && (data.imageUri.startsWith('file://') || data.imageUri.startsWith('content://') || data.imageUri.startsWith('blob:'))) {
    const filename = data.imageUri.split('/').pop() || 'product.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    formData.append('image', {
      uri: data.imageUri,
      name: filename,
      type,
    } as any);
  }

  return await apiRequest<{ success: boolean }>('/api/products.php', {
    method: 'POST',
    body: formData,
    isFormData: true,
  });
}

export async function deleteProduct(id: number): Promise<{ success: boolean }> {
  return await apiRequest<{ success: boolean }>(`/api/products.php?id=${id}`, {
    method: 'DELETE',
  });
}
