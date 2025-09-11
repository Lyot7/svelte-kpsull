import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { order, orderItem, product, user } from '$lib/server/db/schema';
import { eq, and, desc, sql } from 'drizzle-orm';

export const load = (async ({ locals, url }) => {
  const session = locals.session;
  
  if (!session) {
    throw redirect(302, '/auth/login');
  }
  
  if (locals.user?.role !== 'creator') {
    throw redirect(302, '/');
  }
  
  // Récupérer les paramètres de pagination et filtrage
  const page = Number(url.searchParams.get('page') || '1');
  const limit = Number(url.searchParams.get('limit') || '10');
  const status = url.searchParams.get('status') || undefined;
  const offset = (page - 1) * limit;
  
  // Récupérer les commandes du créateur
  const whereConditions = [eq(order.clientId, locals.user.id)];
  if (status) {
    whereConditions.push(eq(order.status, status as 'pending' | 'shipped' | 'delivered' | 'cancelled'));
  }
  
  const orders = await db
    .select({
      id: order.id,
      totalAmount: order.totalAmount,
      platformCommission: order.platformCommission,
      shippingCost: order.shippingCost,
      shippingProvider: order.shippingProvider,
      status: order.status,
      trackingNumber: order.trackingNumber,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      client: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
      }
    })
    .from(order)
    .innerJoin(user, eq(order.clientId, user.id))
    .where(and(...whereConditions))
    .orderBy(desc(order.createdAt))
    .limit(limit)
    .offset(offset);
  
  // Récupérer les articles pour chaque commande
  const ordersWithItems = await Promise.all(
    orders.map(async (orderData) => {
      const items = await db
        .select({
          id: orderItem.id,
          quantity: orderItem.quantity,
          unitPrice: orderItem.unitPrice,
          totalPrice: orderItem.totalPrice,
          product: {
            id: product.id,
            name: product.name,
            images: product.images
          }
        })
        .from(orderItem)
        .innerJoin(product, eq(orderItem.productId, product.id))
        .where(eq(orderItem.orderId, orderData.id));
      
      return {
        ...orderData,
        items
      };
    })
  );
  
  // Récupérer les statistiques du créateur
  const productsCount = await db
    .select({ count: sql`count(*)` })
    .from(product)
    .where(eq(product.creatorId, locals.user.id));
  
  const ordersCount = await db
    .select({ count: sql`count(*)` })
    .from(orderItem)
    .where(eq(orderItem.creatorId, locals.user.id));
  
  // Préparer les données pour le composant
  return {
    user: locals.user ? {
      id: locals.user.id,
      firstName: locals.user.firstName,
      lastName: locals.user.lastName,
      email: locals.user.email,
      role: locals.user.role,
      isEmailVerified: locals.user.isEmailVerified
    } : null,
    orders: ordersWithItems,
    pagination: {
      page,
      limit
    },
    filters: {
      status
    },
    stats: {
      productsCount: Number(productsCount[0].count) || 0,
      ordersCount: Number(ordersCount[0].count) || 0
    }
  };
}) satisfies PageServerLoad;
