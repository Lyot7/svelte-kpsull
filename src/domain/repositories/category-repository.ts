// Repository interface pour Category - Clean Architecture
import type { Category, CreateCategoryData, CategoryTree } from '../entities/category';

export interface CategoryRepository {
  // CRUD operations
  create(data: CreateCategoryData): Promise<string>;
  findById(id: string): Promise<Category | null>;
  findBySlug(slug: string): Promise<Category | null>;
  update(id: string, data: Partial<Category>): Promise<void>;
  delete(id: string): Promise<void>;
  
  // Hiérarchie
  findAll(): Promise<Category[]>;
  findByParent(parentId: string): Promise<Category[]>;
  findRootCategories(): Promise<Category[]>;
  buildTree(): Promise<CategoryTree[]>;
  
  // Recherche
  findByType(type: string): Promise<Category[]>;
  findByName(name: string): Promise<Category[]>;
}
