import type { SubscriptionRepository } from '../../domain/repositories/subscription-repository';
import type { Subscription, CreateSubscriptionData, SubscriptionType, SubscriptionStatus } from '../../domain/entities/subscription';
import { SubscriptionEntity } from '../../domain/entities/subscription';

/**
 * Service pour gérer les abonnements
 */
export class SubscriptionService {
  constructor(private subscriptionRepository: SubscriptionRepository) {}
  
  /**
   * Crée un nouvel abonnement
   */
  async createSubscription(data: CreateSubscriptionData): Promise<string> {
    return this.subscriptionRepository.create(data);
  }
  
  /**
   * Récupère un abonnement par son ID
   */
  async getSubscriptionById(id: string): Promise<Subscription | null> {
    return this.subscriptionRepository.findById(id);
  }
  
  /**
   * Récupère l'abonnement d'un utilisateur
   */
  async getSubscriptionByUser(userId: string): Promise<Subscription | null> {
    return this.subscriptionRepository.findByUser(userId);
  }
  
  /**
   * Vérifie si un utilisateur a un abonnement actif
   */
  async hasActiveSubscription(userId: string): Promise<boolean> {
    const subscription = await this.subscriptionRepository.findByUser(userId);
    
    if (!subscription) {
      return false;
    }
    
    const subscriptionEntity = new SubscriptionEntity(subscription);
    return subscriptionEntity.isActive;
  }
  
  /**
   * Change le type d'abonnement d'un utilisateur
   */
  async changeSubscriptionType(id: string, type: SubscriptionType): Promise<void> {
    const subscription = await this.subscriptionRepository.findById(id);
    
    if (!subscription) {
      throw new Error(`Abonnement avec l'ID ${id} non trouvé`);
    }
    
    // Calculer la nouvelle date de fin
    const startDate = new Date();
    const endDate = SubscriptionEntity.calculateEndDate(type, startDate);
    
    // Mettre à jour l'abonnement
    await this.subscriptionRepository.update(id, {
      type,
      startDate,
      endDate,
      status: 'active'
    });
  }
  
  /**
   * Active un abonnement
   */
  async activateSubscription(id: string): Promise<void> {
    await this.subscriptionRepository.activate(id);
  }
  
  /**
   * Désactive un abonnement
   */
  async deactivateSubscription(id: string): Promise<void> {
    await this.subscriptionRepository.deactivate(id);
  }
  
  /**
   * Renouvelle un abonnement
   */
  async renewSubscription(id: string): Promise<void> {
    await this.subscriptionRepository.renew(id);
  }
  
  /**
   * Récupère les abonnements qui expirent bientôt
   */
  async getExpiringSubscriptions(days: number): Promise<Subscription[]> {
    return this.subscriptionRepository.findExpiring(days);
  }
  
  /**
   * Récupère les abonnements expirés
   */
  async getExpiredSubscriptions(): Promise<Subscription[]> {
    return this.subscriptionRepository.findExpired();
  }
  
  /**
   * Met à jour l'ID d'abonnement Stripe
   */
  async updateStripeSubscriptionId(id: string, stripeSubscriptionId: string): Promise<void> {
    await this.subscriptionRepository.updateStripeSubscriptionId(id, stripeSubscriptionId);
  }
  
  /**
   * Calcule les économies réalisées avec un abonnement annuel
   */
  calculateAnnualSavings(): number {
    return SubscriptionEntity.calculateSavings('annual');
  }
  
  /**
   * Vérifie si un abonnement est proche de l'expiration
   */
  isSubscriptionNearExpiry(subscription: Subscription): boolean {
    const subscriptionEntity = new SubscriptionEntity(subscription);
    return subscriptionEntity.isNearExpiry;
  }
  
  /**
   * Calcule le nombre de jours restants avant l'expiration
   */
  getDaysUntilExpiry(subscription: Subscription): number {
    const subscriptionEntity = new SubscriptionEntity(subscription);
    return subscriptionEntity.daysUntilExpiry;
  }
}
