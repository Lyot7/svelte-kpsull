import type { LayoutServerLoad } from './$types';
import { db } from '$lib/server/db';
import { product, order, orderItem } from '$lib/server/db/schema';
import { eq, sql } from 'drizzle-orm';

export const load = (async ({ locals, fetch }) => {
  // Récupérer les données du profil utilisateur depuis l'API pour s'assurer que les données sont à jour
  let userData = null;
  if (locals.user) {
    try {
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        userData = await response.json();
      }
    } catch (error) {
      console.error('Erreur lors de la récupération du profil utilisateur:', error);
    }
  }
  // Si l'utilisateur est connecté, récupérer ses informations
  if (locals.user) {
    // Statistiques pour les créateurs
    if (locals.user.role === 'creator') {
      // Récupérer le nombre de produits
      const productsCount = await db.select({ count: sql`count(*)` })
        .from(product)
        .where(eq(product.creatorId, locals.user.id));
      
      // Récupérer les IDs des commandes contenant des produits du créateur
      const orderItemsQuery = await db.select({ orderId: orderItem.orderId })
        .from(orderItem)
        .where(eq(orderItem.creatorId, locals.user.id))
        .groupBy(orderItem.orderId);
      
      const orderIds = orderItemsQuery.map(item => item.orderId);
      
      // Récupérer le nombre total de commandes pour ce créateur
      let ordersCount = 0;
      if (orderIds.length > 0) {
        const orderCountResult = await db.select({ count: sql`count(*)` })
          .from(order)
          .where(sql`${order.id} IN (${orderIds.join(',')})`);
        
        ordersCount = Number(orderCountResult[0].count) || 0;
      }
      
      return {
        user: userData || {
          id: locals.user.id,
          firstName: locals.user.firstName,
          lastName: locals.user.lastName,
          email: locals.user.email,
          role: locals.user.role,
          isEmailVerified: locals.user.isEmailVerified,
          avatar: locals.user.avatar
        },
        stats: {
          productsCount: Number(productsCount[0].count) || 0,
          ordersCount
        }
      };
    }
    
    // Pour les clients ou autres rôles
    return {
      user: userData || {
        id: locals.user.id,
        firstName: locals.user.firstName,
        lastName: locals.user.lastName,
        email: locals.user.email,
        role: locals.user.role,
        isEmailVerified: locals.user.isEmailVerified,
        avatar: locals.user.avatar
      },
      stats: null
    };
  }
  
  // Si l'utilisateur n'est pas connecté
  return {
    user: null,
    stats: null
  };
}) satisfies LayoutServerLoad;
