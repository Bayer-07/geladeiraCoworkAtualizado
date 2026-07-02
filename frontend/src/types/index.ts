export interface User {
  id: string;
  name: string;
  phone?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  stockQuantity: number;
  minimumStock: number;
  categoryId: string;
  category?: Category;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  stockQuantity: number;
}

export interface SaleItem {
  id: string;
  productId: string;
  product?: Product;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  userId: string;
  user?: User;
  totalAmount: number;
  pixCode: string;
  items?: SaleItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Admin {
  id: string;
  name: string;
  email: string;
}

export interface DashboardData {
  totalSalesLast7Days: number;
  totalAmountLast7Days: number;
  lowStockProducts: Product[];
  salesByDay: { date: string; count: number; total: number }[];
  topProducts: { product: Product; totalSold: number }[];
}

export interface SaleResponse {
  sale: Sale;
  pixCode: string;
  pixQRCode: string;
}

export interface NotificationSettings {
  natyCampaignEnabled: boolean;
}
