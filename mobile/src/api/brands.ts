// Brands Public Read API Service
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
