import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { order, orderItem, product, user } from '$lib/server/db/schema';
import { eq, desc, sql } from 'drizzle-orm';

export const load = (async ({ locals }) => {
  // Vérifier si l'utilisateur est connecté
  if (!locals.user) {
    throw redirect(302, '/auth');
  }

  // Vérifier si c'est un client (pas un créateur)
  if (locals.user.role !== 'client') {
    throw redirect(302, '/creator/orders');
  }

  try {
    // Récupérer les commandes du client avec les détails
    const orders = await db
      .select({
        id: order.id,
        status: order.status,
        totalAmount: order.totalAmount,
        shippingAddress: order.shippingAddress,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        items: {
          id: orderItem.id,
          quantity: orderItem.quantity,
          price: orderItem.price,
          product: {
            id: product.id,
            name: product.name,
            slug: product.slug,
            images: product.images
          },
          creator: {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName
          }
        }
      })
      .from(order)
      .innerJoin(orderItem, eq(order.id, orderItem.orderId))
      .innerJoin(product, eq(orderItem.productId, product.id))
      .innerJoin(user, eq(orderItem.creatorId, user.id))
      .where(eq(order.userId, locals.user.id))
      .orderBy(desc(order.createdAt));

    // Grouper les commandes et leurs articles
    const ordersMap = new Map();
    
    for (const row of orders) {
      if (!ordersMap.has(row.id)) {
        ordersMap.set(row.id, {
          id: row.id,
          status: row.status,
          totalAmount: row.totalAmount,
          shippingAddress: row.shippingAddress,
          createdAt: row.createdAt,
          updatedAt: row.updatedAt,
          items: []
        });
      }
      
      ordersMap.get(row.id).items.push(row.items);
    }

    const clientOrders = Array.from(ordersMap.values());

    return {
      orders: clientOrders
    };
  } catch (error) {
    console.error('Error loading client orders:', error);
    return {
      orders: []
    };
  }
}) satisfies PageServerLoad;
