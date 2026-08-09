import { Product, RestockRequest, DemandData } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Ergonomic Office Chair',
    category: 'Furniture',
    stock: 0,
    status: 'out-of-stock',
    price: 249.99,
    demandScore: 95,
    imageUrl: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=500&q=80',
  },
  {
    id: 'p2',
    name: 'Wireless Noise-Canceling Headphones',
    category: 'Electronics',
    stock: 12,
    status: 'in-stock',
    price: 349.00,
    demandScore: 78,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80',
  },
  {
    id: 'p3',
    name: 'Mechanical Keyboard (Linear Switches)',
    category: 'Electronics',
    stock: 0,
    status: 'restocking',
    price: 129.99,
    expectedDate: '2026-08-12',
    demandScore: 88,
    imageUrl: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&q=80',
  },
  {
    id: 'p4',
    name: 'Adjustable Standing Desk',
    category: 'Furniture',
    stock: 5,
    status: 'in-stock',
    price: 499.00,
    demandScore: 65,
    imageUrl: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?w=500&q=80',
  },
  {
    id: 'p5',
    name: 'Ultra-Wide Curved Monitor',
    category: 'Electronics',
    stock: 0,
    status: 'out-of-stock',
    price: 799.99,
    demandScore: 92,
    imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&q=80',
  },
];

export const INITIAL_REQUESTS: RestockRequest[] = [
  {
    id: 'req_1',
    productId: 'p3',
    productName: 'Mechanical Keyboard (Linear Switches)',
    quantity: 50,
    status: 'dispatched',
    requestedAt: '2026-08-05T10:00:00Z',
    eta: '2026-08-12T14:00:00Z',
    logs: [
      { id: 'l1', action: 'Restock requested by System', timestamp: '2026-08-05T10:00:00Z', actor: 'System Auto-Trigger', role: 'system' },
      { id: 'l2', action: 'Approved by Warehouse Manager', timestamp: '2026-08-05T11:30:00Z', actor: 'Alex (Warehouse)', role: 'warehouse' },
      { id: 'l3', action: 'Order acknowledged by Supplier', timestamp: '2026-08-06T09:00:00Z', actor: 'TechCorp Supplier', role: 'supplier' },
      { id: 'l4', action: 'Items dispatched via Freight', timestamp: '2026-08-08T08:00:00Z', actor: 'TechCorp Logistics', role: 'supplier' }
    ]
  }
];

export const REGION_HEATMAP_DATA = [
  { region: 'Seattle WH-1', demand: 85, color: 'bg-red-500' },
  { region: 'Austin WH-3', demand: 45, color: 'bg-yellow-400' },
  { region: 'New York WH-2', demand: 92, color: 'bg-red-600' },
  { region: 'Denver WH-4', demand: 60, color: 'bg-orange-400' },
  { region: 'Chicago WH-5', demand: 30, color: 'bg-green-400' },
];

export const TREND_DATA = [
  { month: 'Jan', demand: 4000 },
  { month: 'Feb', demand: 3000 },
  { month: 'Mar', demand: 5000 },
  { month: 'Apr', demand: 7000 },
  { month: 'May', demand: 6000 },
  { month: 'Jun', demand: 8500 },
];
