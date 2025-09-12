import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { product, category, user } from '$lib/server/db/schema';
import { eq, sql, desc } from 'drizzle-orm';

export const load = (async ({ locals }) => {
  try {
    // Récupérer les produits actifs avec leurs créateurs et catégories
    const products = await db
      .select({
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        images: product.images,
        stock: product.stock,
        isActive: product.isActive,
        slug: product.slug,
        createdAt: product.createdAt,
        category: {
          id: category.id,
          name: category.name,
          slug: category.slug,
          parentId: category.parentId
        },
        creator: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName
        }
      })
      .from(product)
      .innerJoin(category, eq(product.categoryId, category.id))
      .innerJoin(user, eq(product.creatorId, user.id))
      .where(eq(product.isActive, true))
      .orderBy(desc(product.createdAt));

    // Récupérer les catégories principales pour les filtres
    const mainCategories = await db
      .select()
      .from(category)
      .where(sql`${category.parentId} IS NULL`)
      .orderBy(sql`
        CASE 
          WHEN ${category.slug} = 'vetements' THEN 1
          WHEN ${category.slug} = 'chaussures' THEN 2
          WHEN ${category.slug} = 'accessoires' THEN 3
          ELSE 4
        END
      `);

    // Récupérer les sous-catégories
    const subCategories = await db
      .select()
      .from(category)
      .where(sql`${category.parentId} IS NOT NULL`)
      .orderBy(category.name);

    // Créer un mapping des catégories pour faciliter l'affichage
    const categoryMap = [...mainCategories, ...subCategories].reduce((map, cat) => {
      map[cat.id] = cat;
      return map;
    }, {} as Record<string, typeof category.$inferSelect>);

    // Enrichir les produits avec les chemins de catégories complets
    const enrichedProducts = products.map(prod => {
      const cat = categoryMap[prod.category.id];
      let categoryPath = cat?.name || '';
      
      // Si la catégorie a un parent, ajouter le chemin complet
      if (cat?.parentId && categoryMap[cat.parentId]) {
        categoryPath = `${categoryMap[cat.parentId].name} > ${categoryPath}`;
      }
      
      return {
        ...prod,
        categoryPath,
        // Garder la structure de catégorie originale pour les filtres
        category: {
          id: prod.category.id,
          name: prod.category.name,
          slug: prod.category.slug,
          parentId: prod.category.parentId
        }
      };
    });

    return {
      products: enrichedProducts,
      categories: {
        main: mainCategories,
        sub: subCategories,
        all: [...mainCategories, ...subCategories]
      },
      user: locals.user ? {
        id: locals.user.id,
        firstName: locals.user.firstName,
        lastName: locals.user.lastName,
        email: locals.user.email,
        role: locals.user.role,
        isEmailVerified: locals.user.isEmailVerified
      } : null
    };
  } catch (error) {
    console.error('Error loading homepage data:', error);
    return {
      products: [],
      categories: {
        main: [],
        sub: [],
        all: []
      },
      user: null
    };
  }
}) satisfies PageServerLoad;
