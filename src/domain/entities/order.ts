// Entité Order du domaine métier KPSULL
export interface Order {
  id: string;
  clientId: string;
  totalAmount: number;
  platformCommission: number;
  shippingCost: number;
  shippingProvider: ShippingProvider;
  shippingAddressId: string;
  status: OrderStatus;
  trackingNumber?: string;
  stripePaymentIntentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  creatorId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  createdAt: Date;
}

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
export type ShippingProvider = 'mondial_relay' | 'chronopost' | 'colissimo';

export interface CreateOrderData {
  clientId: string;
  items: Array<{
    productId: string;
    creatorId: string;
    quantity: number;
    unitPrice: number;
  }>;
  shippingAddressId: string;
  shippingProvider: ShippingProvider;
  shippingCost: number;
}

export interface ShippingInfo {
  provider: ShippingProvider;
  cost: number;
  estimatedDelivery: Date;
}

// Configuration des frais de livraison par transporteur
export const SHIPPING_COSTS: Record<ShippingProvider, number> = {
  mondial_relay: 4.99,
  chronopost: 8.99,
  colissimo: 6.99
};

// Méthodes métier pour l'entité Order
export class OrderEntity {
  constructor(private order: Order) {}

  get isPaid(): boolean {
    return this.order.status === 'paid';
  }

  get isShipped(): boolean {
    return ['shipped', 'delivered'].includes(this.order.status);
  }

  get isDelivered(): boolean {
    return this.order.status === 'delivered';
  }

  get isCancellable(): boolean {
    return ['pending', 'paid'].includes(this.order.status);
  }

  get formattedTotal(): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(this.order.totalAmount);
  }

  get formattedShippingCost(): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(this.order.shippingCost);
  }

  calculateSubtotal(): number {
    return this.order.totalAmount - this.order.shippingCost;
  }

  markAsPaid(stripePaymentIntentId: string): void {
    this.order.status = 'paid';
    this.order.stripePaymentIntentId = stripePaymentIntentId;
    this.order.updatedAt = new Date();
  }

  markAsShipped(trackingNumber: string): void {
    if (!this.isPaid) {
      throw new Error('La commande doit être payée avant d\'être expédiée');
    }
    this.order.status = 'shipped';
    this.order.trackingNumber = trackingNumber;
    this.order.updatedAt = new Date();
  }

  markAsDelivered(): void {
    if (!this.isShipped) {
      throw new Error('La commande doit être expédiée avant d\'être livrée');
    }
    this.order.status = 'delivered';
    this.order.updatedAt = new Date();
  }

  cancel(): void {
    if (!this.isCancellable) {
      throw new Error('Cette commande ne peut plus être annulée');
    }
    this.order.status = 'cancelled';
    this.order.updatedAt = new Date();
  }

  static calculatePlatformCommission(subtotal: number, commissionRate: number = 0.05): number {
    return subtotal * commissionRate;
  }

  static create(data: CreateOrderData, commissionRate: number = 0.05): Omit<Order, 'id' | 'createdAt' | 'updatedAt'> {
    const subtotal = data.items.reduce((total, item) => total + (item.unitPrice * item.quantity), 0);
    const platformCommission = OrderEntity.calculatePlatformCommission(subtotal, commissionRate);
    const totalAmount = subtotal + data.shippingCost;

    return {
      clientId: data.clientId,
      totalAmount,
      platformCommission,
      shippingCost: data.shippingCost,
      shippingProvider: data.shippingProvider,
      shippingAddressId: data.shippingAddressId,
      status: 'pending'
    };
  }
}
