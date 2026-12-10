export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  createdAt: Date | null;
}

export type ProductInput = Omit<Product, 'id' | 'createdAt'>;