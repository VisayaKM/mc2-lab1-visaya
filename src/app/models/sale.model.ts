export interface Sale {
  id: string;
  customerName: string;
  total: number;
  itemCount: number;
  createdAt: Date | null;
}

export interface SaleItem {
  id: string;
  productId: string;
  productName: string;
  unitPrice: number;
  qty: number;
  lineTotal: number;
}

export type SaleLine = Omit<SaleItem, 'id' | 'lineTotal'>;