import { redirect, error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { product, category } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';
import { checkCreatorSubscription } from '$lib/utils/subscription-access';

export const load = (async ({ params, locals }) => {
  const session = locals.session;

  if (!session) {
    throw redirect(302, '/auth/login');
  }

  if (locals.user?.role !== 'creator') {
    throw redirect(302, '/');
  }

  try {
    const productId = params.id;

    // Récupérer le produit avec sa catégorie
    const productData = await db
      .select({
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        images: product.images,
        isActive: product.isActive,
        categoryId: product.categoryId,
        slug: product.slug,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
        category: {
          id: category.id,
          name: category.name,
          type: category.type
        }
      })
      .from(product)
      .leftJoin(category, eq(product.categoryId, category.id))
      .where(
        and(
          eq(product.id, productId),
          eq(product.creatorId, locals.user.id)
        )
      )
      .limit(1);

    if (productData.length === 0) {
      throw error(404, 'Produit non trouvé');
    }

    const realProduct = {
      ...productData[0],
      price: Number(productData[0].price) // Convertir le prix en nombre
    };

    // Récupérer toutes les catégories pour le formulaire
    interface CategoryData {
      id: string;
      name: string;
      type: string;
      parentId: string | null;
    }
    
    interface OrganizedCategory extends CategoryData {
      children: CategoryData[];
    }
    
    let organizedCategories: OrganizedCategory[] = [];
    
    try {
      const categories = await db
        .select({
          id: category.id,
          name: category.name,
          type: category.type,
          parentId: category.parentId
        })
        .from(category)
        .orderBy(category.name);

      // Organiser les catégories par hiérarchie
      const categoriesByParent: Record<string, CategoryData[]> = {};
      const rootCategories: CategoryData[] = [];

      categories.forEach(cat => {
        if (cat.parentId) {
          if (!categoriesByParent[cat.parentId]) {
            categoriesByParent[cat.parentId] = [];
          }
          categoriesByParent[cat.parentId].push(cat);
        } else {
          rootCategories.push(cat);
        }
      });

      // Ajouter les sous-catégories à leurs parents
      organizedCategories = rootCategories.map(root => ({
        ...root,
        children: categoriesByParent[root.id] || []
      }));
    } catch (error) {
      console.error('Erreur lors de la récupération des catégories:', error);
      organizedCategories = [];
    }

    // Vérifier l'abonnement du créateur
    const subscriptionAccess = await checkCreatorSubscription(locals.user.id);

    return {
      product: realProduct,
      categories: organizedCategories,
      stats: {
        productsCount: 0 // Placeholder pour l'instant
      },
      subscriptionAccess
    };
  } catch (err) {
    console.error('Erreur lors du chargement du produit:', err);
    throw error(500, 'Erreur lors du chargement du produit');
  }
}) satisfies PageServerLoad;