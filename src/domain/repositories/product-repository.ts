// Repository interface pour Product - Clean Architecture
import type { Product, CreateProductData, UpdateProductData, ProductFilters } from '../entities/product';

export interface ProductRepository {
  // CRUD operations
  create(data: CreateProductData): Promise<string>;
  findById(id: string): Promise<Product | null>;
  findBySlug(slug: string): Promise<Product | null>;
  update(id: string, data: UpdateProductData): Promise<void>;
  delete(id: string): Promise<void>;
  
  // Recherche et filtrage
  findAll(filters?: ProductFilters): Promise<Product[]>;
  findByCreator(creatorId: string): Promise<Product[]>;
  findByCategory(categoryId: string): Promise<Product[]>;
  search(query: string): Promise<Product[]>;
  
  // Gestion du stock
  updateStock(id: string, quantity: number): Promise<void>;
  reduceStock(id: string, quantity: number): Promise<void>;
  
  // États
  activate(id: string): Promise<void>;
  deactivate(id: string): Promise<void>;
  
  // Pagination
  findPaginated(page: number, limit: number, filters?: ProductFilters): Promise<{
    products: Product[];
    total: number;
    hasMore: boolean;
  }>;
  
  // Statistiques
  countByCreator(creatorId: string): Promise<number>;
  findMostPopular(limit: number): Promise<Product[]>;
}
