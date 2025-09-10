// Entité Subscription du domaine métier KPSULL
export interface Subscription {
  id: string;
  userId: string;
  type: SubscriptionType;
  status: SubscriptionStatus;
  startDate: Date;
  endDate: Date;
  price: number;
  stripeSubscriptionId?: string;
  createdAt: Date;
}

export type SubscriptionType = 'monthly' | 'annual';
export type SubscriptionStatus = 'active' | 'inactive' | 'expired';

export interface CreateSubscriptionData {
  userId: string;
  type: SubscriptionType;
  stripeSubscriptionId?: string;
}

// Prix des abonnements selon les spécifications
export const SUBSCRIPTION_PRICES: Record<SubscriptionType, number> = {
  monthly: 100.00,
  annual: 1000.00
};

// Méthodes métier pour l'entité Subscription
export class SubscriptionEntity {
  constructor(private subscription: Subscription) {}

  get isActive(): boolean {
    return this.subscription.status === 'active' && !this.isExpired;
  }

  get isExpired(): boolean {
    return new Date() > this.subscription.endDate;
  }

  get daysUntilExpiry(): number {
    const now = new Date();
    const expiry = this.subscription.endDate;
    const diffTime = expiry.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  get isNearExpiry(): boolean {
    return this.daysUntilExpiry <= 7 && this.daysUntilExpiry > 0;
  }

  get formattedPrice(): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(this.subscription.price);
  }

  get renewalDate(): Date {
    if (this.subscription.type === 'monthly') {
      const renewal = new Date(this.subscription.endDate);
      renewal.setMonth(renewal.getMonth() + 1);
      return renewal;
    } else {
      const renewal = new Date(this.subscription.endDate);
      renewal.setFullYear(renewal.getFullYear() + 1);
      return renewal;
    }
  }

  canCreateProducts(): boolean {
    return this.isActive;
  }

  activate(): void {
    this.subscription.status = 'active';
  }

  deactivate(): void {
    this.subscription.status = 'inactive';
  }

  expire(): void {
    this.subscription.status = 'expired';
  }

  renew(): void {
    if (this.subscription.type === 'monthly') {
      this.subscription.endDate = new Date(this.subscription.endDate.getTime() + 30 * 24 * 60 * 60 * 1000);
    } else {
      this.subscription.endDate = new Date(this.subscription.endDate.getTime() + 365 * 24 * 60 * 60 * 1000);
    }
    this.subscription.status = 'active';
  }

  static calculateEndDate(type: SubscriptionType, startDate: Date = new Date()): Date {
    const endDate = new Date(startDate);
    
    if (type === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    return endDate;
  }

  static calculateSavings(type: SubscriptionType): number {
    if (type === 'annual') {
      const monthlyYearlyCost = SUBSCRIPTION_PRICES.monthly * 12;
      const annualCost = SUBSCRIPTION_PRICES.annual;
      return monthlyYearlyCost - annualCost;
    }
    return 0;
  }

  static create(data: CreateSubscriptionData): Omit<Subscription, 'id' | 'createdAt'> {
    const startDate = new Date();
    const endDate = SubscriptionEntity.calculateEndDate(data.type, startDate);
    const price = SUBSCRIPTION_PRICES[data.type];

    return {
      userId: data.userId,
      type: data.type,
      status: 'active',
      startDate,
      endDate,
      price,
      stripeSubscriptionId: data.stripeSubscriptionId
    };
  }
}
