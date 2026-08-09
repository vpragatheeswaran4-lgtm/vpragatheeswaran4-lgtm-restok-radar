export type ProductStatus = 'in-stock' | 'out-of-stock' | 'restocking';

export interface Product {
  id: string;
  name: string;
  category: string;
  stock: number;
  status: ProductStatus;
  price: number;
  expectedDate?: string;
  demandScore: number;
  imageUrl: string;
}

export type RequestStatus = 'pending' | 'approved' | 'dispatched' | 'delivered';

export interface AuditLog {
  id: string;
  action: string;
  timestamp: string;
  actor: string;
  role: 'customer' | 'warehouse' | 'supplier' | 'system';
}

export interface RestockRequest {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  status: RequestStatus;
  requestedAt: string;
  logs: AuditLog[];
  eta?: string;
}

export interface DemandData {
  name: string;
  demand: number;
}
