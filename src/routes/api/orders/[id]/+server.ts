import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { order, orderItem, product, user, address } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

// GET /api/orders/[id] - Récupérer une commande spécifique
export const GET: RequestHandler = async ({ params, locals }) => {
  const session = locals.session;
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    // Récupérer la commande
    const orderData = await db.select()
      .from(order)
      .where(eq(order.id, params.id))
      .limit(1);
    
    if (orderData.length === 0) {
      return json({ error: 'Commande non trouvée' }, { status: 404 });
    }
    
    const orderDetail = orderData[0];
    
    // Vérifier les autorisations
    if (locals.user?.role === 'client' && orderDetail.clientId !== locals.user?.id) {
      return json({ error: 'Non autorisé' }, { status: 403 });
    }
    
    // Récupérer les items de la commande
    const items = await db.select()
      .from(orderItem)
      .where(eq(orderItem.orderId, params.id));
    
    // Si c'est un créateur, vérifier qu'il a des produits dans cette commande
    if (locals.user?.role === 'creator') {
      const creatorItems = items.filter(item => item.creatorId === locals.user?.id);
      
      if (creatorItems.length === 0) {
        return json({ error: 'Non autorisé' }, { status: 403 });
      }
    }
    
    // Récupérer les infos des produits
    const productIds = items.map(item => item.productId);
    const products = await db.select({
      id: product.id,
      name: product.name,
      images: product.images,
      creatorId: product.creatorId
    })
    .from(product)
    .where(
      productIds.map(id => eq(product.id, id)).reduce((prev, curr) => prev || curr, eq(product.id, ''))
    );
    
    // Récupérer les infos du client
    const client = await db.select({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email
    })
    .from(user)
    .where(eq(user.id, orderDetail.clientId))
    .limit(1);
    
    // Récupérer l'adresse de livraison
    const shippingAddress = await db.select()
      .from(address)
      .where(eq(address.id, orderDetail.shippingAddressId))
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
    
    // Si c'est un créateur, ne renvoyer que ses items
    const finalItems = locals.user?.role === 'creator'
      ? enrichedItems.filter(item => item.creatorId === locals.user?.id)
      : enrichedItems;
    
    const result = {
      ...orderDetail,
      items: finalItems,
      client: client[0] ? {
        id: client[0].id,
        name: `${client[0].firstName} ${client[0].lastName}`,
        email: client[0].email
      } : null,
      shippingAddress: shippingAddress[0] || null
    };
    
    return json(result);
  } catch (error) {
    console.error('Erreur lors de la récupération de la commande:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};

// PATCH /api/orders/[id] - Mettre à jour une commande (statut, tracking, etc.)
export const PATCH: RequestHandler = async ({ params, request, locals }) => {
  const session = locals.session;
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    // Récupérer la commande
    const orderData = await db.select()
      .from(order)
      .where(eq(order.id, params.id))
      .limit(1);
    
    if (orderData.length === 0) {
      return json({ error: 'Commande non trouvée' }, { status: 404 });
    }
    
    const orderDetail = orderData[0];
    
    // Récupérer les items de la commande pour vérifier si le créateur a des produits
    const items = await db.select()
      .from(orderItem)
      .where(eq(orderItem.orderId, params.id));
    
    // Si c'est un créateur, vérifier qu'il a des produits dans cette commande
    if (locals.user?.role === 'creator') {
      const creatorItems = items.filter(item => item.creatorId === locals.user?.id);
      
      if (creatorItems.length === 0) {
        return json({ error: 'Non autorisé' }, { status: 403 });
      }
    } else if (locals.user?.role === 'client' && orderDetail.clientId !== locals.user?.id) {
      // Si c'est un client, vérifier que c'est sa commande
      return json({ error: 'Non autorisé' }, { status: 403 });
    }
    
    // Récupérer les données à mettre à jour
    const updateData = await request.json();
    
    // Vérifier les permissions selon le rôle
    if (locals.user?.role === 'client') {
      // Les clients ne peuvent pas modifier grand chose
      const allowedFields = ['shippingAddressId'];
      Object.keys(updateData).forEach(key => {
        if (!allowedFields.includes(key)) {
          delete updateData[key];
        }
      });
    }
    
    // Mettre à jour la commande
    const [updatedOrder] = await db.update(order)
      .set({
        ...updateData,
        updatedAt: new Date()
      })
      .where(eq(order.id, params.id))
      .returning();
    
    return json(updatedOrder);
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la commande:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
