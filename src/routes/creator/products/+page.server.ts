import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { product, category, orderItem } from '$lib/server/db/schema';
import { eq, sql } from 'drizzle-orm';
import { checkCreatorSubscription } from '$lib/utils/subscription-access';

export const load = (async ({ locals }) => {
  const session = locals.session;
  
  if (!session) {
    throw redirect(302, '/auth/login');
  }
  
  if (locals.user?.role !== 'creator') {
    throw redirect(302, '/');
  }

  // Vérifier l'abonnement du créateur
  const access = await checkCreatorSubscription(locals.user.id);
  
  // Récupérer les produits du créateur
  const products = await db.select({
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price,
    stock: product.stock,
    isActive: product.isActive,
    images: product.images,
    categoryId: product.categoryId,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    slug: product.slug
  })
  .from(product)
  .where(eq(product.creatorId, locals.user?.id || ''))
  .orderBy(product.createdAt);
  
  // Récupérer les catégories pour les afficher
  const categories = await db.select().from(category).orderBy(sql`
    CASE 
      WHEN ${category.slug} = 'vetements' THEN 1
      WHEN ${category.slug} = 'chaussures' THEN 2
      WHEN ${category.slug} = 'accessoires' THEN 3
      ELSE 4
    END,
    ${category.parentId} IS NULL DESC,
    ${category.name}
  `);
  
  // Créer un mapping des catégories pour afficher les noms complets
  const categoryMap = categories.reduce((map, cat) => {
    map[cat.id] = cat;
    return map;
  }, {} as Record<string, typeof category.$inferSelect>);
  
  // Récupérer les statistiques de vente pour chaque produit
  const salesStats = await Promise.all(
    products.map(async (prod) => {
      const sales = await db
        .select({ 
          totalSold: sql`COALESCE(SUM(${orderItem.quantity}), 0)`,
          totalRevenue: sql`COALESCE(SUM(${orderItem.totalPrice}), 0)`
        })
        .from(orderItem)
        .where(eq(orderItem.productId, prod.id));
      
      return {
        productId: prod.id,
        totalSold: Number(sales[0].totalSold) || 0,
        totalRevenue: Number(sales[0].totalRevenue) || 0
      };
    })
  );
  
  // Créer un mapping des statistiques
  const salesMap = salesStats.reduce((map, stat) => {
    map[stat.productId] = stat;
    return map;
  }, {} as Record<string, { totalSold: number; totalRevenue: number }>);
  
  // Enrichir les produits avec les informations de catégorie et statistiques
  const enrichedProducts = products.map(prod => {
    const cat = categoryMap[prod.categoryId];
    let categoryPath = cat?.name || '';
    
    // Si la catégorie a un parent, ajouter le chemin complet
    if (cat?.parentId && categoryMap[cat.parentId]) {
      categoryPath = `${categoryMap[cat.parentId].name} > ${categoryPath}`;
    }
    
    const sales = salesMap[prod.id] || { totalSold: 0, totalRevenue: 0 };
    
    return {
      ...prod,
      category: categoryPath,
      sales: sales.totalSold,
      revenue: sales.totalRevenue
    };
  });
  
  // Récupérer les statistiques du créateur
  const productsCount = products.length;
  
  // Récupérer le nombre de commandes
  const ordersCountResult = await db
    .select({ count: sql`count(DISTINCT ${orderItem.orderId})` })
    .from(orderItem)
    .where(eq(orderItem.creatorId, locals.user?.id || ''));
  
  const ordersCount = Number(ordersCountResult[0].count) || 0;
  
  return {
    user: {
      id: locals.user?.id,
      firstName: locals.user?.firstName,
      lastName: locals.user?.lastName,
      email: locals.user?.email,
      role: locals.user?.role,
      avatar: locals.user?.avatar,
      isEmailVerified: locals.user?.isEmailVerified
    },
    products: enrichedProducts,
    categories,
    stats: {
      productsCount,
      ordersCount
    },
    subscriptionAccess: {
      canCreateProducts: access.canCreateProducts,
      canPublishProducts: access.canPublishProducts,
      subscriptionStatus: access.subscriptionStatus,
      subscriptionEndDate: access.subscriptionEndDate,
      reason: access.reason
    }
  };
}) satisfies PageServerLoad;
