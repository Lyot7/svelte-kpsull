// Entité Cart du domaine métier KPSULL
export interface CartItem {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
  createdAt: Date;
}

export interface CartItemWithProduct extends CartItem {
  product: {
    id: string;
    name: string;
    price: number;
    images: string[];
    stock: number;
    isActive: boolean;
    creatorId: string;
  };
}

export interface AddToCartData {
  userId: string;
  productId: string;
  quantity: number;
}

export interface UpdateCartItemData {
  quantity: number;
}

// Méthodes métier pour l'entité Cart
export class CartEntity {
  constructor(private items: CartItemWithProduct[]) {}

  get totalItems(): number {
    return this.items.reduce((total, item) => total + item.quantity, 0);
  }

  get subtotal(): number {
    return this.items.reduce((total, item) => {
      if (item.product.isActive && item.product.stock >= item.quantity) {
        return total + (item.product.price * item.quantity);
      }
      return total;
    }, 0);
  }

  get formattedSubtotal(): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(this.subtotal);
  }

  get availableItems(): CartItemWithProduct[] {
    return this.items.filter(item => 
      item.product.isActive && item.product.stock >= item.quantity
    );
  }

  get unavailableItems(): CartItemWithProduct[] {
    return this.items.filter(item => 
      !item.product.isActive || item.product.stock < item.quantity
    );
  }

  get isEmpty(): boolean {
    return this.availableItems.length === 0;
  }

  getItemByProductId(productId: string): CartItemWithProduct | undefined {
    return this.items.find(item => item.productId === productId);
  }

  canCheckout(): boolean {
    return !this.isEmpty && this.unavailableItems.length === 0;
  }

  calculateTotal(shippingCost: number): number {
    return this.subtotal + shippingCost;
  }

  calculatePlatformCommission(commissionRate: number = 0.05): number {
    return this.subtotal * commissionRate;
  }

  // Regrouper les articles par créateur pour la gestion des commandes
  groupByCreator(): Map<string, CartItemWithProduct[]> {
    const groups = new Map<string, CartItemWithProduct[]>();
    
    this.availableItems.forEach(item => {
      const creatorId = item.product.creatorId;
      if (!groups.has(creatorId)) {
        groups.set(creatorId, []);
      }
      groups.get(creatorId)!.push(item);
    });

    return groups;
  }

  validateStock(): boolean {
    return this.items.every(item => 
      item.product.isActive && item.product.stock >= item.quantity
    );
  }
}
