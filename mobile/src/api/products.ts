// Products Public Read API Service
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
