// Repository interface pour Subscription - Clean Architecture
import type { Subscription, CreateSubscriptionData, SubscriptionType, SubscriptionStatus } from '../entities/subscription';

export interface SubscriptionRepository {
  // CRUD operations
  create(data: CreateSubscriptionData): Promise<string>;
  findById(id: string): Promise<Subscription | null>;
  findByUser(userId: string): Promise<Subscription | null>;
  update(id: string, data: Partial<Subscription>): Promise<void>;
  delete(id: string): Promise<void>;
  
  // Gestion des états
  activate(id: string): Promise<void>;
  deactivate(id: string): Promise<void>;
  expire(id: string): Promise<void>;
  renew(id: string): Promise<void>;
  
  // Recherche et filtrage
  findByStatus(status: SubscriptionStatus): Promise<Subscription[]>;
  findByType(type: SubscriptionType): Promise<Subscription[]>;
  findExpiring(days: number): Promise<Subscription[]>;
  findExpired(): Promise<Subscription[]>;
  
  // Stripe integration
  updateStripeSubscriptionId(id: string, stripeSubscriptionId: string): Promise<void>;
  findByStripeSubscriptionId(stripeSubscriptionId: string): Promise<Subscription | null>;
}
