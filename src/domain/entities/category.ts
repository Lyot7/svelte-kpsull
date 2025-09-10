// Entité Category du domaine métier KPSULL
export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  parentId?: string;
  slug: string;
  createdAt: Date;
}

export type CategoryType = 'homme' | 'femme' | 'accessoire' | 'vetements';

export interface CategoryWithChildren extends Category {
  children: Category[];
}

export interface CategoryTree extends Category {
  children: CategoryTree[];
  level: number;
}

export interface CreateCategoryData {
  name: string;
  type: CategoryType;
  parentId?: string;
}

// Méthodes métier pour l'entité Category
export class CategoryEntity {
  constructor(private category: Category) {}

  get isMainCategory(): boolean {
    return !this.category.parentId;
  }

  get isSubCategory(): boolean {
    return !!this.category.parentId;
  }

  static generateSlug(name: string, parentSlug?: string): string {
    const baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    return parentSlug ? `${parentSlug}-${baseSlug}` : baseSlug;
  }

  static create(data: CreateCategoryData, parentSlug?: string): Omit<Category, 'id' | 'createdAt'> {
    return {
      name: data.name,
      type: data.type,
      parentId: data.parentId,
      slug: CategoryEntity.generateSlug(data.name, parentSlug)
    };
  }

  static buildTree(categories: Category[]): CategoryTree[] {
    const categoryMap = new Map<string, CategoryTree>();
    const roots: CategoryTree[] = [];

    // Créer la map des catégories avec leurs enfants vides
    categories.forEach(cat => {
      categoryMap.set(cat.id, { ...cat, children: [], level: 0 });
    });

    // Construire l'arbre
    categories.forEach(cat => {
      const categoryNode = categoryMap.get(cat.id)!;
      
      if (cat.parentId) {
        const parent = categoryMap.get(cat.parentId);
        if (parent) {
          categoryNode.level = parent.level + 1;
          parent.children.push(categoryNode);
        }
      } else {
        roots.push(categoryNode);
      }
    });

    return roots;
  }

  static flattenTree(tree: CategoryTree[]): Category[] {
    const flattened: Category[] = [];
    
    function traverse(nodes: CategoryTree[]) {
      nodes.forEach(node => {
        flattened.push({
          id: node.id,
          name: node.name,
          type: node.type,
          parentId: node.parentId,
          slug: node.slug,
          createdAt: node.createdAt
        });
        if (node.children.length > 0) {
          traverse(node.children);
        }
      });
    }

    traverse(tree);
    return flattened;
  }

  static getCategoryPath(categories: Category[], targetCategoryId: string): Category[] {
    const categoryMap = new Map<string, Category>();
    categories.forEach(cat => categoryMap.set(cat.id, cat));

    const path: Category[] = [];
    let currentCategory = categoryMap.get(targetCategoryId);

    while (currentCategory) {
      path.unshift(currentCategory);
      currentCategory = currentCategory.parentId ? categoryMap.get(currentCategory.parentId) : undefined;
    }

    return path;
  }
}
