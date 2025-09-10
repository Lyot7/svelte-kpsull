// Entité Product du domaine métier KPSULL
export interface Product {
  id: string;
  creatorId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  stock: number;
  isActive: boolean;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductData {
  creatorId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  stock: number;
}

export interface UpdateProductData {
  name?: string;
  description?: string;
  price?: number;
  images?: string[];
  stock?: number;
  isActive?: boolean;
  categoryId?: string;
}

export interface ProductFilters {
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  creatorId?: string;
  isActive?: boolean;
}

// Méthodes métier pour l'entité Product
export class ProductEntity {
  constructor(private product: Product) {}

  get isAvailable(): boolean {
    return this.product.isActive && this.product.stock > 0;
  }

  get formattedPrice(): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(this.product.price);
  }

  get primaryImage(): string | null {
    return this.product.images.length > 0 ? this.product.images[0] : null;
  }

  canBePurchased(quantity: number = 1): boolean {
    return this.isAvailable && this.product.stock >= quantity;
  }

  calculatePlatformCommission(commissionRate: number = 0.05): number {
    return this.product.price * commissionRate;
  }

  calculateCreatorEarnings(commissionRate: number = 0.05): number {
    return this.product.price - this.calculatePlatformCommission(commissionRate);
  }

  reduceStock(quantity: number): void {
    if (this.product.stock < quantity) {
      throw new Error('Stock insuffisant');
    }
    this.product.stock -= quantity;
    this.product.updatedAt = new Date();
  }

  static generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  static create(data: CreateProductData): Omit<Product, 'id' | 'createdAt' | 'updatedAt'> {
    return {
      ...data,
      isActive: true,
      slug: ProductEntity.generateSlug(data.name)
    };
  }
}
