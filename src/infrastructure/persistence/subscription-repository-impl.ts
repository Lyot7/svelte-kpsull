import { db } from '../../lib/server/db';
import { eq, lt, desc, and } from 'drizzle-orm';
import type { SubscriptionRepository } from '../../domain/repositories/subscription-repository';
import type { Subscription, CreateSubscriptionData, SubscriptionType, SubscriptionStatus } from '../../domain/entities/subscription';
import { subscription as subscriptionTable } from '../../lib/server/db/schema';
import type { InferSelectModel } from 'drizzle-orm';
import { SubscriptionEntity } from '../../domain/entities/subscription';

/**
 * Implémentation de SubscriptionRepository utilisant Drizzle ORM
 */
export class SubscriptionRepositoryImpl implements SubscriptionRepository {
  /**
   * Convertit les données de la base de données vers le type Subscription
   */
  private convertToSubscription(data: InferSelectModel<typeof subscriptionTable>): Subscription {
    return {
      ...data,
      price: Number(data.price)
    } as Subscription;
  }
  /**
   * Crée un nouvel abonnement
   */
  async create(data: CreateSubscriptionData): Promise<string> {
    // Utiliser la méthode statique de SubscriptionEntity pour créer un nouvel abonnement
    const subscriptionData = SubscriptionEntity.create(data);
    
    // Insérer dans la base de données
    const [result] = await db.insert(subscriptionTable).values({
      userId: subscriptionData.userId,
      type: subscriptionData.type,
      status: subscriptionData.status,
      startDate: subscriptionData.startDate,
      endDate: subscriptionData.endDate,
      price: subscriptionData.price.toString(),
      stripeSubscriptionId: subscriptionData.stripeSubscriptionId,
      createdAt: new Date()
    }).returning({ id: subscriptionTable.id });
    
    return result.id;
  }
  
  /**
   * Trouve un abonnement par son ID
   */
  async findById(id: string): Promise<Subscription | null> {
    const result = await db.select()
      .from(subscriptionTable)
      .where(eq(subscriptionTable.id, id))
      .limit(1);
    
    if (result.length === 0) {
      return null;
    }
    
    return this.convertToSubscription(result[0]);
  }
  
  /**
   * Trouve l'abonnement d'un utilisateur
   */
  async findByUser(userId: string): Promise<Subscription | null> {
    const result = await db.select()
      .from(subscriptionTable)
      .where(eq(subscriptionTable.userId, userId))
      .orderBy(desc(subscriptionTable.createdAt))
      .limit(1);
    
    if (result.length === 0) {
      return null;
    }
    
    return this.convertToSubscription(result[0]);
  }
  
  /**
   * Met à jour un abonnement
   */
  async update(id: string, data: Partial<Subscription>): Promise<void> {
    const updateData: Record<string, unknown> = {};
    
    // Copier les propriétés en convertissant le prix si nécessaire
    if (data.userId !== undefined) updateData.userId = data.userId;
    if (data.type !== undefined) updateData.type = data.type;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.startDate !== undefined) updateData.startDate = data.startDate;
    if (data.endDate !== undefined) updateData.endDate = data.endDate;
    if (data.price !== undefined) updateData.price = data.price.toString();
    if (data.stripeSubscriptionId !== undefined) updateData.stripeSubscriptionId = data.stripeSubscriptionId;
    if (data.createdAt !== undefined) updateData.createdAt = data.createdAt;
    
    await db.update(subscriptionTable)
      .set(updateData)
      .where(eq(subscriptionTable.id, id));
  }
  
  /**
   * Supprime un abonnement
   */
  async delete(id: string): Promise<void> {
    await db.delete(subscriptionTable)
      .where(eq(subscriptionTable.id, id));
  }
  
  /**
   * Active un abonnement
   */
  async activate(id: string): Promise<void> {
    await db.update(subscriptionTable)
      .set({ status: 'active' })
      .where(eq(subscriptionTable.id, id));
  }
  
  /**
   * Désactive un abonnement
   */
  async deactivate(id: string): Promise<void> {
    await db.update(subscriptionTable)
      .set({ status: 'inactive' })
      .where(eq(subscriptionTable.id, id));
  }
  
  /**
   * Marque un abonnement comme expiré
   */
  async expire(id: string): Promise<void> {
    await db.update(subscriptionTable)
      .set({ status: 'expired' })
      .where(eq(subscriptionTable.id, id));
  }
  
  /**
   * Renouvelle un abonnement
   */
  async renew(id: string): Promise<void> {
    // Récupérer l'abonnement actuel
    const subscription = await this.findById(id);
    
    if (!subscription) {
      throw new Error(`Abonnement avec l'ID ${id} non trouvé`);
    }
    
    // Créer une instance de SubscriptionEntity pour utiliser la méthode renew
    const subscriptionEntity = new SubscriptionEntity(subscription);
    subscriptionEntity.renew();
    
    // Mettre à jour l'abonnement
    await db.update(subscriptionTable)
      .set({ 
        status: 'active',
        endDate: subscription.endDate
      })
      .where(eq(subscriptionTable.id, id));
  }
  
  /**
   * Trouve les abonnements par statut
   */
  async findByStatus(status: SubscriptionStatus): Promise<Subscription[]> {
    const result = await db.select()
      .from(subscriptionTable)
      .where(eq(subscriptionTable.status, status))
      .orderBy(desc(subscriptionTable.createdAt));
    
    return result.map(item => this.convertToSubscription(item));
  }
  
  /**
   * Trouve les abonnements par type
   */
  async findByType(type: SubscriptionType): Promise<Subscription[]> {
    const result = await db.select()
      .from(subscriptionTable)
      .where(eq(subscriptionTable.type, type))
      .orderBy(desc(subscriptionTable.createdAt));
    
    return result.map(item => this.convertToSubscription(item));
  }
  
  /**
   * Trouve les abonnements qui expirent dans un certain nombre de jours
   */
  async findExpiring(days: number): Promise<Subscription[]> {
    const now = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(now.getDate() + days);
    
    const result = await db.select()
      .from(subscriptionTable)
      .where(
        and(
          eq(subscriptionTable.status, 'active'),
          lt(subscriptionTable.endDate, expiryDate)
        )
      )
      .orderBy(subscriptionTable.endDate);
    
    return result.map(item => this.convertToSubscription(item));
  }
  
  /**
   * Trouve les abonnements expirés
   */
  async findExpired(): Promise<Subscription[]> {
    const now = new Date();
    
    const result = await db.select()
      .from(subscriptionTable)
      .where(
        and(
          eq(subscriptionTable.status, 'active'),
          lt(subscriptionTable.endDate, now)
        )
      )
      .orderBy(desc(subscriptionTable.endDate));
    
    return result.map(item => this.convertToSubscription(item));
  }
  
  /**
   * Met à jour l'ID d'abonnement Stripe
   */
  async updateStripeSubscriptionId(id: string, stripeSubscriptionId: string): Promise<void> {
    await db.update(subscriptionTable)
      .set({ stripeSubscriptionId })
      .where(eq(subscriptionTable.id, id));
  }
  
  /**
   * Trouve un abonnement par son ID Stripe
   */
  async findByStripeSubscriptionId(stripeSubscriptionId: string): Promise<Subscription | null> {
    const result = await db.select()
      .from(subscriptionTable)
      .where(eq(subscriptionTable.stripeSubscriptionId, stripeSubscriptionId))
      .limit(1);
    
    if (result.length === 0) {
      return null;
    }
    
    return this.convertToSubscription(result[0]);
  }
}
