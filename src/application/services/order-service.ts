import type { OrderRepository } from '../../domain/repositories/order-repository';
import type { Order, OrderItem, CreateOrderData, OrderStatus, ShippingProvider } from '../../domain/entities/order';
import { OrderEntity } from '../../domain/entities/order';

/**
 * Service pour gérer les commandes
 */
export class OrderService {
  constructor(private orderRepository: OrderRepository) {}
  
  /**
   * Crée une nouvelle commande
   */
  async createOrder(data: CreateOrderData): Promise<string> {
    return this.orderRepository.create(data);
  }
  
  /**
   * Récupère une commande par son ID
   */
  async getOrderById(id: string): Promise<Order | null> {
    return this.orderRepository.findById(id);
  }
  
  /**
   * Récupère les commandes d'un client
   */
  async getOrdersByClient(clientId: string): Promise<Order[]> {
    return this.orderRepository.findByClient(clientId);
  }
  
  /**
   * Récupère les commandes d'un créateur
   */
  async getOrdersByCreator(creatorId: string): Promise<Order[]> {
    return this.orderRepository.findByCreator(creatorId);
  }
  
  /**
   * Récupère les commandes par statut
   */
  async getOrdersByStatus(status: OrderStatus): Promise<Order[]> {
    return this.orderRepository.findByStatus(status);
  }
  
  /**
   * Récupère les items d'une commande
   */
  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return this.orderRepository.findOrderItems(orderId);
  }
  
  /**
   * Marque une commande comme payée
   */
  async markOrderAsPaid(id: string, stripePaymentIntentId: string): Promise<void> {
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new Error(`Commande avec l'ID ${id} non trouvée`);
    }
    
    const orderEntity = new OrderEntity(order);
    orderEntity.markAsPaid(stripePaymentIntentId);
    
    await this.orderRepository.markAsPaid(id, stripePaymentIntentId);
  }
  
  /**
   * Marque une commande comme expédiée
   */
  async markOrderAsShipped(id: string, trackingNumber: string): Promise<void> {
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new Error(`Commande avec l'ID ${id} non trouvée`);
    }
    
    const orderEntity = new OrderEntity(order);
    orderEntity.markAsShipped(trackingNumber);
    
    await this.orderRepository.markAsShipped(id, trackingNumber);
  }
  
  /**
   * Marque une commande comme livrée
   */
  async markOrderAsDelivered(id: string): Promise<void> {
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new Error(`Commande avec l'ID ${id} non trouvée`);
    }
    
    const orderEntity = new OrderEntity(order);
    orderEntity.markAsDelivered();
    
    await this.orderRepository.markAsDelivered(id);
  }
  
  /**
   * Annule une commande
   */
  async cancelOrder(id: string): Promise<void> {
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new Error(`Commande avec l'ID ${id} non trouvée`);
    }
    
    const orderEntity = new OrderEntity(order);
    orderEntity.cancel();
    
    await this.orderRepository.cancel(id);
  }
  
  /**
   * Met à jour les informations de livraison
   */
  async updateShippingInfo(id: string, provider: ShippingProvider, trackingNumber: string): Promise<void> {
    await this.orderRepository.updateShippingInfo(id, provider, trackingNumber);
  }
  
  /**
   * Récupère le chiffre d'affaires total
   */
  async getTotalRevenue(creatorId?: string): Promise<number> {
    return this.orderRepository.getTotalRevenue(creatorId);
  }
  
  /**
   * Récupère le nombre de commandes
   */
  async getOrderCount(creatorId?: string): Promise<number> {
    return this.orderRepository.getOrderCount(creatorId);
  }
  
  /**
   * Récupère les commandes récentes
   */
  async getRecentOrders(limit: number, creatorId?: string): Promise<Order[]> {
    return this.orderRepository.findRecentOrders(limit, creatorId);
  }
  
  /**
   * Récupère les commandes avec pagination
   */
  async getPaginatedOrders(page: number, limit: number, clientId?: string): Promise<{
    orders: Order[];
    total: number;
    hasMore: boolean;
  }> {
    return this.orderRepository.findPaginated(page, limit, clientId);
  }
}
