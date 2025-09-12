import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { user, order, orderItem, product } from '$lib/server/db/schema';
import { eq, desc } from 'drizzle-orm';
import { sql } from 'drizzle-orm';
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
  
  // Récupérer les informations complètes du créateur
  const creatorProfile = await db.select({
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    role: user.role,
    isEmailVerified: user.isEmailVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  })
  .from(user)
  .where(eq(user.id, locals.user?.id || ''))
  .limit(1);
  
  if (creatorProfile.length === 0) {
    throw redirect(302, '/auth/login');
  }
  
  // Récupérer le nombre total de produits du créateur
  const productsCount = await db.select({ count: sql`count(*)` })
    .from(product)
    .where(eq(product.creatorId, locals.user?.id || ''));
  
  // Récupérer les IDs des commandes contenant des produits du créateur
  const orderItemsQuery = await db.select({ orderId: orderItem.orderId })
    .from(orderItem)
    .where(eq(orderItem.creatorId, locals.user?.id || ''))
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
  
  // Récupérer les commandes récentes
  let recentOrders: Array<{
    id: string;
    clientId: string;
    totalAmount: string;
    status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
    createdAt: Date;
  }> = [];
  if (orderIds.length > 0) {
    recentOrders = await db.select({
      id: order.id,
      clientId: order.clientId,
      totalAmount: order.totalAmount,
      status: order.status,
      createdAt: order.createdAt
    })
    .from(order)
    .where(sql`${order.id} IN (${orderIds.join(',')})`)
    .orderBy(desc(order.createdAt))
    .limit(5);
  }
  
  return {
    creator: creatorProfile[0],
    stats: {
      productsCount: Number(productsCount[0].count) || 0,
      ordersCount,
      // Vous pouvez ajouter d'autres statistiques ici
    },
    recentOrders,
    subscriptionAccess: {
      canCreateProducts: access.canCreateProducts,
      canPublishProducts: access.canPublishProducts,
      subscriptionStatus: access.subscriptionStatus,
      subscriptionEndDate: access.subscriptionEndDate,
      reason: access.reason
    }
  };
}) satisfies PageServerLoad;
