import { db } from '../../lib/server/db';
import { eq, and, desc } from 'drizzle-orm';
import type { OrderRepository } from '../../domain/repositories/order-repository';
import type { Order, OrderItem, CreateOrderData, OrderStatus, ShippingProvider } from '../../domain/entities/order';
import { orders, orderItems } from '../../lib/server/db/schema';
import { OrderEntity } from '../../domain/entities/order';

/**
 * Implémentation de OrderRepository utilisant Drizzle ORM
 */
export class OrderRepositoryImpl implements OrderRepository {
  /**
   * Crée une nouvelle commande
   */
  async create(data: CreateOrderData): Promise<string> {
    // Utiliser la méthode statique de OrderEntity pour créer une nouvelle commande
    const orderData = OrderEntity.create(data);
    
    // Insérer dans la base de données
    const [result] = await db.insert(orders).values({
      clientId: orderData.clientId,
      totalAmount: orderData.totalAmount,
      platformCommission: orderData.platformCommission,
      shippingCost: orderData.shippingCost,
      shippingProvider: orderData.shippingProvider,
      shippingAddressId: orderData.shippingAddressId,
      status: orderData.status,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning({ id: orders.id });
    
    // Ajouter les items de commande
    if (data.items.length > 0) {
      await this.addItems(result.id, data.items.map(item => ({
        productId: item.productId,
        creatorId: item.creatorId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.quantity * item.unitPrice
      })));
    }
    
    return result.id;
  }
  
  /**
   * Trouve une commande par son ID
   */
  async findById(id: string): Promise<Order | null> {
    const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    
    if (result.length === 0) {
      return null;
    }
    
    return result[0] as Order;
  }
  
  /**
   * Met à jour une commande
   */
  async update(id: string, data: Partial<Order>): Promise<void> {
    await db.update(orders)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(orders.id, id));
  }
  
  /**
   * Supprime une commande
   */
  async delete(id: string): Promise<void> {
    // Supprimer d'abord les items liés
    await db.delete(orderItems).where(eq(orderItems.orderId, id));
    
    // Puis supprimer la commande
    await db.delete(orders).where(eq(orders.id, id));
  }
  
  /**
   * Ajoute des items à une commande
   */
  async addItems(orderId: string, items: Omit<OrderItem, 'id' | 'orderId' | 'createdAt'>[]): Promise<void> {
    const itemsToInsert = items.map(item => ({
      orderId,
      productId: item.productId,
      creatorId: item.creatorId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.totalPrice,
      createdAt: new Date()
    }));
    
    await db.insert(orderItems).values(itemsToInsert);
  }
  
  /**
   * Trouve les items d'une commande
   */
  async findOrderItems(orderId: string): Promise<OrderItem[]> {
    const result = await db.select()
      .from(orderItems)
      .where(eq(orderItems.orderId, orderId));
    
    return result as OrderItem[];
  }
  
  /**
   * Trouve les commandes d'un client
   */
  async findByClient(clientId: string): Promise<Order[]> {
    const result = await db.select()
      .from(orders)
      .where(eq(orders.clientId, clientId))
      .orderBy(desc(orders.createdAt));
    
    return result as Order[];
  }
  
  /**
   * Trouve les commandes contenant des produits d'un créateur
   */
  async findByCreator(creatorId: string): Promise<Order[]> {
    // Trouver d'abord les IDs des commandes contenant des produits du créateur
    const orderIds = await db.select({ orderId: orderItems.orderId })
      .from(orderItems)
      .where(eq(orderItems.creatorId, creatorId))
      .groupBy(orderItems.orderId);
    
    if (orderIds.length === 0) {
      return [];
    }
    
    // Puis récupérer les commandes correspondantes
    const result = await db.select()
      .from(orders)
      .where(
        orderIds.map(item => eq(orders.id, item.orderId))
          .reduce((prev, curr) => prev || curr)
      )
      .orderBy(desc(orders.createdAt));
    
    return result as Order[];
  }
  
  /**
   * Trouve les commandes par statut
   */
  async findByStatus(status: OrderStatus): Promise<Order[]> {
    const result = await db.select()
      .from(orders)
      .where(eq(orders.status, status))
      .orderBy(desc(orders.createdAt));
    
    return result as Order[];
  }
  
  /**
   * Met à jour le statut d'une commande
   */
  async updateStatus(id: string, status: OrderStatus): Promise<void> {
    await db.update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, id));
  }
  
  /**
   * Marque une commande comme payée
   */
  async markAsPaid(id: string, stripePaymentIntentId: string): Promise<void> {
    await db.update(orders)
      .set({ 
        status: 'paid', 
        stripePaymentIntentId, 
        updatedAt: new Date() 
      })
      .where(eq(orders.id, id));
  }
  
  /**
   * Marque une commande comme expédiée
   */
  async markAsShipped(id: string, trackingNumber: string): Promise<void> {
    await db.update(orders)
      .set({ 
        status: 'shipped', 
        trackingNumber, 
        updatedAt: new Date() 
      })
      .where(eq(orders.id, id));
  }
  
  /**
   * Marque une commande comme livrée
   */
  async markAsDelivered(id: string): Promise<void> {
    await db.update(orders)
      .set({ 
        status: 'delivered', 
        updatedAt: new Date() 
      })
      .where(eq(orders.id, id));
  }
  
  /**
   * Annule une commande
   */
  async cancel(id: string): Promise<void> {
    await db.update(orders)
      .set({ 
        status: 'cancelled', 
        updatedAt: new Date() 
      })
      .where(eq(orders.id, id));
  }
  
  /**
   * Met à jour les informations de livraison
   */
  async updateShippingInfo(id: string, provider: ShippingProvider, trackingNumber: string): Promise<void> {
    await db.update(orders)
      .set({ 
        shippingProvider: provider, 
        trackingNumber, 
        updatedAt: new Date() 
      })
      .where(eq(orders.id, id));
  }
  
  /**
   * Trouve une commande par numéro de suivi
   */
  async findByTrackingNumber(trackingNumber: string): Promise<Order | null> {
    const result = await db.select()
      .from(orders)
      .where(eq(orders.trackingNumber, trackingNumber))
      .limit(1);
    
    if (result.length === 0) {
      return null;
    }
    
    return result[0] as Order;
  }
  
  /**
   * Calcule le chiffre d'affaires total
   */
  async getTotalRevenue(creatorId?: string): Promise<number> {
    if (creatorId) {
      // Calculer le chiffre d'affaires pour un créateur spécifique
      const result = await db.select({
        totalRevenue: orderItems.totalPrice
      })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(
        and(
          eq(orderItems.creatorId, creatorId),
          eq(orders.status, 'paid')
        )
      );
      
      return result.reduce((sum, item) => sum + Number(item.totalRevenue), 0);
    } else {
      // Calculer le chiffre d'affaires total
      const result = await db.select({
        totalRevenue: orders.totalAmount
      })
      .from(orders)
      .where(eq(orders.status, 'paid'));
      
      return result.reduce((sum, item) => sum + Number(item.totalRevenue), 0);
    }
  }
  
  /**
   * Compte le nombre de commandes
   */
  async getOrderCount(creatorId?: string): Promise<number> {
    if (creatorId) {
      // Compter les commandes pour un créateur spécifique
      const result = await db.select({ orderId: orderItems.orderId })
        .from(orderItems)
        .where(eq(orderItems.creatorId, creatorId))
        .groupBy(orderItems.orderId);
      
      return result.length;
    } else {
      // Compter toutes les commandes
      const result = await db.select({ count: orders.id })
        .from(orders);
      
      return result.length;
    }
  }
  
  /**
   * Trouve les commandes récentes
   */
  async findRecentOrders(limit: number, creatorId?: string): Promise<Order[]> {
    if (creatorId) {
      // Trouver les commandes récentes pour un créateur spécifique
      const orderIds = await db.select({ orderId: orderItems.orderId })
        .from(orderItems)
        .where(eq(orderItems.creatorId, creatorId))
        .groupBy(orderItems.orderId);
      
      if (orderIds.length === 0) {
        return [];
      }
      
      const result = await db.select()
        .from(orders)
        .where(
          orderIds.map(item => eq(orders.id, item.orderId))
            .reduce((prev, curr) => prev || curr)
        )
        .orderBy(desc(orders.createdAt))
        .limit(limit);
      
      return result as Order[];
    } else {
      // Trouver toutes les commandes récentes
      const result = await db.select()
        .from(orders)
        .orderBy(desc(orders.createdAt))
        .limit(limit);
      
      return result as Order[];
    }
  }
  
  /**
   * Trouve les commandes avec pagination
   */
  async findPaginated(page: number, limit: number, clientId?: string): Promise<{
    orders: Order[];
    total: number;
    hasMore: boolean;
  }> {
    const offset = (page - 1) * limit;
    
    let query = db.select().from(orders);
    
    // Filtrer par client si spécifié
    if (clientId) {
      query = query.where(eq(orders.clientId, clientId));
    }
    
    // Compter le total
    const totalResult = await db.select({ count: orders.id })
      .from(orders)
      .where(clientId ? eq(orders.clientId, clientId) : undefined);
    
    const total = totalResult.length;
    
    // Récupérer les résultats paginés
    const result = await query
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset);
    
    return {
      orders: result as Order[],
      total,
      hasMore: offset + result.length < total
    };
  }
}
