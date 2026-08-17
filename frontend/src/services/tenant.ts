import api from "@/services/apiClient";

export interface Plan {
  name: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  limits: {
    maxStores: number;
    maxProducts: number;
    maxOrdersPerMonth: number;
  };
}

export interface Store {
  id: string;
  name: string;
  slug: string;
  description?: string;
  domain?: string;
  custom_domain?: string;
  is_active?: boolean;
  template_key?: string;
  templateKey?: string;
  theme?: StoreTheme;
  seoTitle?: string;
  seoDescription?: string;
  products?: Product[];
}

export interface StoreTheme {
  primary?: string;
  secondary?: string;
  background?: string;
  accent?: string;
  hero?: {
    background?: string;
    text?: string;
    accent?: string;
  };
}

export interface StoreTemplate {
  key: string;
  title: string;
  description: string;
  premium: boolean;
  accent: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  store_id: string;
  price: number;
  stock_quantity: number;
  category_id?: string;
  category?: { id: string; name: string };
  status?: 'draft' | 'active' | 'inactive';
  currency?: 'USD' | 'VES';
  barcode?: string;
  metadata?: {
    variants?: string[];
    [key: string]: unknown;
  };
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  is_active?: boolean;
}

export interface Order {
  id: string;
  customer_name: string;
  customer_email?: string;
  customer_phone?: string;
  total_amount: number;
  currency?: string;
  status?: string;
  payment_status?: string;
  store_id: string;
}

export interface TenantResponse {
  success: boolean;
  data?: {
    tenant?: Record<string, unknown>;
    plans?: Plan[];
    stores?: Store[];
    store?: Store;
    products?: Product[];
    product?: Product;
    categories?: Category[];
    category?: Category;
    orders?: Order[];
    order?: Order;
  };
  message?: string;
}

export async function fetchPlans(): Promise<Plan[]> {
  const response = await api.get<TenantResponse>("/api/plans");
  return response.data.data?.plans || [];
}

export async function updateTenantPlan(plan: string): Promise<TenantResponse> {
  const response = await api.put<TenantResponse>("/api/tenants/plan", { plan });
  return response.data;
}

export async function fetchMyTenant(): Promise<TenantResponse> {
  const response = await api.get<TenantResponse>("/api/tenants/me");
  return response.data;
}

export async function fetchStores(): Promise<TenantResponse> {
  const response = await api.get<TenantResponse>("/api/stores");
  return response.data;
}

export async function createStore(store: { name: string; slug: string; templateKey?: string; theme?: StoreTheme }): Promise<TenantResponse> {
  const response = await api.post<TenantResponse>("/api/stores", store);
  return response.data;
}

export async function fetchStoreTemplates(): Promise<{ templates: StoreTemplate[]; plan?: string }> {
  const response = await api.get<{ success: boolean; data?: { templates?: StoreTemplate[]; plan?: string } }>('/api/stores/templates');
  return { templates: response.data.data?.templates || [], plan: response.data.data?.plan };
}

export async function fetchPublicStore(slug: string): Promise<TenantResponse> {
  const response = await api.get<TenantResponse>(`/api/public/stores/${encodeURIComponent(slug)}`);
  return response.data;
}

export interface PublicOrderItem {
  productId: string;
  quantity: number;
}

export async function createPublicOrder(slug: string, order: {
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  notes?: string;
  items: PublicOrderItem[];
}): Promise<TenantResponse> {
  const response = await api.post<TenantResponse>(`/api/public/stores/${encodeURIComponent(slug)}/orders`, order);
  return response.data;
}

export async function updateStore(storeId: string, store: Partial<Store>): Promise<TenantResponse> {
  const response = await api.put<TenantResponse>(`/api/stores/${storeId}`, store);
  return response.data;
}

export async function deleteStore(storeId: string): Promise<TenantResponse> {
  const response = await api.delete<TenantResponse>(`/api/stores/${storeId}`);
  return response.data;
}

export async function fetchProducts(): Promise<TenantResponse> {
  const response = await api.get<TenantResponse>("/api/products");
  return response.data;
}

export async function createProduct(product: Partial<Product> & { storeId: string }): Promise<TenantResponse> {
  const response = await api.post<TenantResponse>("/api/products", product);
  return response.data;
}

export async function updateProduct(productId: string, product: Partial<Product>): Promise<TenantResponse> {
  const response = await api.put<TenantResponse>(`/api/products/${productId}`, product);
  return response.data;
}

export async function deleteProduct(productId: string): Promise<TenantResponse> {
  const response = await api.delete<TenantResponse>(`/api/products/${productId}`);
  return response.data;
}

export async function updateProductStock(productId: string, stockQuantity: number): Promise<TenantResponse> {
  const response = await api.patch<TenantResponse>(`/api/products/${productId}/stock`, { stockQuantity });
  return response.data;
}

export async function fetchCategories(): Promise<TenantResponse> {
  const response = await api.get<TenantResponse>("/api/categories");
  return response.data;
}

export async function createCategory(category: Partial<Category>): Promise<TenantResponse> {
  const response = await api.post<TenantResponse>("/api/categories", category);
  return response.data;
}

export async function updateCategory(categoryId: string, category: Partial<Category>): Promise<TenantResponse> {
  const response = await api.put<TenantResponse>(`/api/categories/${categoryId}`, category);
  return response.data;
}

export async function deleteCategory(categoryId: string): Promise<TenantResponse> {
  const response = await api.delete<TenantResponse>(`/api/categories/${categoryId}`);
  return response.data;
}

export async function fetchOrders(): Promise<TenantResponse> {
  const response = await api.get<TenantResponse>("/api/orders");
  return response.data;
}

export async function createOrder(order: Partial<Order> & { storeId: string; customerName: string; totalAmount: number }): Promise<TenantResponse> {
  const response = await api.post<TenantResponse>("/api/orders", order);
  return response.data;
}

export async function updateOrder(orderId: string, order: Partial<Order>): Promise<TenantResponse> {
  const response = await api.put<TenantResponse>(`/api/orders/${orderId}`, order);
  return response.data;
}

export async function deleteOrder(orderId: string): Promise<TenantResponse> {
  const response = await api.delete<TenantResponse>(`/api/orders/${orderId}`);
  return response.data;
}
