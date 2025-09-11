import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { order, orderItem, product, user, address } from '$lib/server/db/schema';
import { eq, desc, and, inArray } from 'drizzle-orm';
import { sql } from 'drizzle-orm';

// GET /api/orders - Récupérer les commandes du créateur connecté
export const GET: RequestHandler = async ({ locals, url }) => {
  const session = locals.session;
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    const page = Number(url.searchParams.get('page') || '1');
    const limit = Number(url.searchParams.get('limit') || '10');
    const statusFilter = url.searchParams.get('status');
    const offset = (page - 1) * limit;
    
    // Pour un créateur, on récupère les commandes qui contiennent ses produits
    if (locals.user?.role === 'creator') {
      // D'abord, récupérer les IDs des commandes contenant des produits du créateur
      const orderItemsQuery = await db.select({ orderId: orderItem.orderId })
        .from(orderItem)
        .where(eq(orderItem.creatorId, locals.user?.id || ''))
        .groupBy(orderItem.orderId);
      
      if (orderItemsQuery.length === 0) {
        return json({ orders: [], total: 0, hasMore: false });
      }
      
      const orderIds = orderItemsQuery.map(item => item.orderId);
      
      // Construire la requête avec les conditions
      let whereConditions;
      
      if (statusFilter && ['pending', 'paid', 'shipped', 'delivered', 'cancelled'].includes(statusFilter)) {
        whereConditions = and(
          inArray(order.id, orderIds),
          eq(order.status, statusFilter as 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled')
        );
      } else {
        whereConditions = inArray(order.id, orderIds);
      }
      
      // Récupérer les commandes
      const orders = await db.select()
        .from(order)
        .where(whereConditions)
        .orderBy(desc(order.createdAt))
        .limit(limit)
        .offset(offset);
      
      // Compter le total
      const totalResult = await db.select({ count: sql`count(*)` })
        .from(order)
        .where(whereConditions);
      
      const total = Number(totalResult[0].count) || 0;
      
      // Récupérer les informations des clients
      const clientIds = orders.map(o => o.clientId);
      const clients = clientIds.length > 0 ? await db.select({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
      })
      .from(user)
      .where(inArray(user.id, clientIds)) : [];
      
      // Récupérer les items de commande pour chaque commande
      const orderDetails = await Promise.all(orders.map(async (o) => {
        const items = await db.select()
          .from(orderItem)
          .where(eq(orderItem.orderId, o.id));
        
        // Récupérer les infos des produits
        const productIds = items.map(item => item.productId);
        const products = productIds.length > 0 ? await db.select({
          id: product.id,
          name: product.name,
          images: product.images
        })
        .from(product)
        .where(inArray(product.id, productIds)) : [];
        
        // Trouver le client correspondant
        const client = clients.find(c => c.id === o.clientId);
        
        // Enrichir les items avec les infos produits
        const enrichedItems = items.map(item => {
          const productInfo = products.find(p => p.id === item.productId);
          return {
            ...item,
            productName: productInfo?.name || 'Produit inconnu',
            productImage: productInfo?.images?.[0] || null
          };
        });
        
        // Filtrer pour ne garder que les items du créateur
        const creatorItems = enrichedItems.filter(item => item.creatorId === locals.user?.id);
        
        return {
          ...o,
          items: creatorItems,
          client: client ? {
            id: client.id,
            name: `${client.firstName} ${client.lastName}`,
            email: client.email
          } : null
        };
      }));
      
      return json({
        orders: orderDetails,
        total,
        hasMore: offset + orders.length < total
      });
    } else {
      // Pour un client, on récupère ses propres commandes
      let whereConditions;
      
      if (statusFilter && ['pending', 'paid', 'shipped', 'delivered', 'cancelled'].includes(statusFilter)) {
        whereConditions = and(
          eq(order.clientId, locals.user?.id || ''),
          eq(order.status, statusFilter as 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled')
        );
      } else {
        whereConditions = eq(order.clientId, locals.user?.id || '');
      }
      
      // Récupérer les commandes
      const orders = await db.select()
        .from(order)
        .where(whereConditions)
        .orderBy(desc(order.createdAt))
        .limit(limit)
        .offset(offset);
      
      // Compter le total
      const totalResult = await db.select({ count: sql`count(*)` })
        .from(order)
        .where(whereConditions);
      
      const total = Number(totalResult[0].count) || 0;
      
      // Récupérer les items de commande pour chaque commande
      const orderDetails = await Promise.all(orders.map(async (o) => {
        const items = await db.select()
          .from(orderItem)
          .where(eq(orderItem.orderId, o.id));
        
        // Récupérer les infos des produits
        const productIds = items.map(item => item.productId);
        const products = productIds.length > 0 ? await db.select({
          id: product.id,
          name: product.name,
          images: product.images
        })
        .from(product)
        .where(inArray(product.id, productIds)) : [];
        
        // Récupérer l'adresse de livraison
        const shippingAddress = await db.select()
          .from(address)
          .where(eq(address.id, o.shippingAddressId))
          .limit(1);
        
        // Enrichir les items avec les infos produits
        const enrichedItems = items.map(item => {
          const productInfo = products.find(p => p.id === item.productId);
          return {
            ...item,
            productName: productInfo?.name || 'Produit inconnu',
            productImage: productInfo?.images?.[0] || null
          };
        });
        
        return {
          ...o,
          items: enrichedItems,
          shippingAddress: shippingAddress[0] || null
        };
      }));
      
      return json({
        orders: orderDetails,
        total,
        hasMore: offset + orders.length < total
      });
    }
  } catch (error) {
    console.error('Erreur lors de la récupération des commandes:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};