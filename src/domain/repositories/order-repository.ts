// Repository interface pour Order - Clean Architecture
import type { Order, OrderItem, CreateOrderData, OrderStatus, ShippingProvider } from '../entities/order';

export interface OrderRepository {
  // CRUD operations
  create(data: CreateOrderData): Promise<string>;
  findById(id: string): Promise<Order | null>;
  update(id: string, data: Partial<Order>): Promise<void>;
  delete(id: string): Promise<void>;
  
  // Items de commande
  addItems(orderId: string, items: Omit<OrderItem, 'id' | 'orderId' | 'createdAt'>[]): Promise<void>;
  findOrderItems(orderId: string): Promise<OrderItem[]>;
  
  // Recherche
  findByClient(clientId: string): Promise<Order[]>;
  findByCreator(creatorId: string): Promise<Order[]>; // Commandes contenant des produits du créateur
  findByStatus(status: OrderStatus): Promise<Order[]>;
  
  // Mise à jour du statut
  updateStatus(id: string, status: OrderStatus): Promise<void>;
  markAsPaid(id: string, stripePaymentIntentId: string): Promise<void>;
  markAsShipped(id: string, trackingNumber: string): Promise<void>;
  markAsDelivered(id: string): Promise<void>;
  cancel(id: string): Promise<void>;
  
  // Livraison
  updateShippingInfo(id: string, provider: ShippingProvider, trackingNumber: string): Promise<void>;
  findByTrackingNumber(trackingNumber: string): Promise<Order | null>;
  
  // Statistiques
  getTotalRevenue(creatorId?: string): Promise<number>;
  getOrderCount(creatorId?: string): Promise<number>;
  findRecentOrders(limit: number, creatorId?: string): Promise<Order[]>;
  
  // Pagination
  findPaginated(page: number, limit: number, clientId?: string): Promise<{
    orders: Order[];
    total: number;
    hasMore: boolean;
  }>;
}
