import { db } from '../../lib/server/db';
import { eq, lt, desc } from 'drizzle-orm';
import type { SubscriptionRepository } from '../../domain/repositories/subscription-repository';
import type { Subscription, CreateSubscriptionData, SubscriptionType, SubscriptionStatus } from '../../domain/entities/subscription';
import { subscriptions } from '../../lib/server/db/schema';
import { SubscriptionEntity } from '../../domain/entities/subscription';

/**
 * Implémentation de SubscriptionRepository utilisant Drizzle ORM
 */
export class SubscriptionRepositoryImpl implements SubscriptionRepository {
  /**
   * Crée un nouvel abonnement
   */
  async create(data: CreateSubscriptionData): Promise<string> {
    // Utiliser la méthode statique de SubscriptionEntity pour créer un nouvel abonnement
    const subscriptionData = SubscriptionEntity.create(data);
    
    // Insérer dans la base de données
    const [result] = await db.insert(subscriptions).values({
      userId: subscriptionData.userId,
      type: subscriptionData.type,
      status: subscriptionData.status,
      startDate: subscriptionData.startDate,
      endDate: subscriptionData.endDate,
      price: subscriptionData.price,
      stripeSubscriptionId: subscriptionData.stripeSubscriptionId,
      createdAt: new Date()
    }).returning({ id: subscriptions.id });
    
    return result.id;
  }
  
  /**
   * Trouve un abonnement par son ID
   */
  async findById(id: string): Promise<Subscription | null> {
    const result = await db.select()
      .from(subscriptions)
      .where(eq(subscriptions.id, id))
      .limit(1);
    
    if (result.length === 0) {
      return null;
    }
    
    return result[0] as Subscription;
  }
  
  /**
   * Trouve l'abonnement d'un utilisateur
   */
  async findByUser(userId: string): Promise<Subscription | null> {
    const result = await db.select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .orderBy(desc(subscriptions.createdAt))
      .limit(1);
    
    if (result.length === 0) {
      return null;
    }
    
    return result[0] as Subscription;
  }
  
  /**
   * Met à jour un abonnement
   */
  async update(id: string, data: Partial<Subscription>): Promise<void> {
    await db.update(subscriptions)
      .set(data)
      .where(eq(subscriptions.id, id));
  }
  
  /**
   * Supprime un abonnement
   */
  async delete(id: string): Promise<void> {
    await db.delete(subscriptions)
      .where(eq(subscriptions.id, id));
  }
  
  /**
   * Active un abonnement
   */
  async activate(id: string): Promise<void> {
    await db.update(subscriptions)
      .set({ status: 'active' })
      .where(eq(subscriptions.id, id));
  }
  
  /**
   * Désactive un abonnement
   */
  async deactivate(id: string): Promise<void> {
    await db.update(subscriptions)
      .set({ status: 'inactive' })
      .where(eq(subscriptions.id, id));
  }
  
  /**
   * Marque un abonnement comme expiré
   */
  async expire(id: string): Promise<void> {
    await db.update(subscriptions)
      .set({ status: 'expired' })
      .where(eq(subscriptions.id, id));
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
    await db.update(subscriptions)
      .set({ 
        status: 'active',
        endDate: subscription.endDate
      })
      .where(eq(subscriptions.id, id));
  }
  
  /**
   * Trouve les abonnements par statut
   */
  async findByStatus(status: SubscriptionStatus): Promise<Subscription[]> {
    const result = await db.select()
      .from(subscriptions)
      .where(eq(subscriptions.status, status))
      .orderBy(desc(subscriptions.createdAt));
    
    return result as Subscription[];
  }
  
  /**
   * Trouve les abonnements par type
   */
  async findByType(type: SubscriptionType): Promise<Subscription[]> {
    const result = await db.select()
      .from(subscriptions)
      .where(eq(subscriptions.type, type))
      .orderBy(desc(subscriptions.createdAt));
    
    return result as Subscription[];
  }
  
  /**
   * Trouve les abonnements qui expirent dans un certain nombre de jours
   */
  async findExpiring(days: number): Promise<Subscription[]> {
    const now = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(now.getDate() + days);
    
    const result = await db.select()
      .from(subscriptions)
      .where(
        eq(subscriptions.status, 'active'),
        lt(subscriptions.endDate, expiryDate)
      )
      .orderBy(subscriptions.endDate);
    
    return result as Subscription[];
  }
  
  /**
   * Trouve les abonnements expirés
   */
  async findExpired(): Promise<Subscription[]> {
    const now = new Date();
    
    const result = await db.select()
      .from(subscriptions)
      .where(
        eq(subscriptions.status, 'active'),
        lt(subscriptions.endDate, now)
      )
      .orderBy(desc(subscriptions.endDate));
    
    return result as Subscription[];
  }
  
  /**
   * Met à jour l'ID d'abonnement Stripe
   */
  async updateStripeSubscriptionId(id: string, stripeSubscriptionId: string): Promise<void> {
    await db.update(subscriptions)
      .set({ stripeSubscriptionId })
      .where(eq(subscriptions.id, id));
  }
  
  /**
   * Trouve un abonnement par son ID Stripe
   */
  async findByStripeSubscriptionId(stripeSubscriptionId: string): Promise<Subscription | null> {
    const result = await db.select()
      .from(subscriptions)
      .where(eq(subscriptions.stripeSubscriptionId, stripeSubscriptionId))
      .limit(1);
    
    if (result.length === 0) {
      return null;
    }
    
    return result[0] as Subscription;
  }
}
