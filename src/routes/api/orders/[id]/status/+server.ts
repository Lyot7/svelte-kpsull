import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { order, orderItem } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import type { OrderStatus } from '../../../../../domain/entities/order';

// POST /api/orders/[id]/status - Mettre à jour le statut d'une commande
export const POST: RequestHandler = async ({ params, request, locals }) => {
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
    
    // Récupérer les données de la requête
    const { status, trackingNumber } = await request.json();
    
    // Vérifier que le statut est valide
    const validStatuses: OrderStatus[] = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status as OrderStatus)) {
      return json({ error: 'Statut invalide' }, { status: 400 });
    }
    
    // Vérifier les permissions selon le rôle
    if (locals.user?.role === 'creator') {
      // Vérifier que le créateur a des produits dans cette commande
      const items = await db.select()
        .from(orderItem)
        .where(eq(orderItem.orderId, params.id));
      
      const creatorItems = items.filter(item => item.creatorId === locals.user?.id);
      
      if (creatorItems.length === 0) {
        return json({ error: 'Non autorisé' }, { status: 403 });
      }
      
      // Les créateurs ne peuvent mettre à jour que certains statuts
      const allowedStatusChanges: Record<OrderStatus, OrderStatus[]> = {
        'pending': [],
        'paid': ['shipped'],
        'shipped': ['delivered'],
        'delivered': [],
        'cancelled': []
      };
      
      if (!allowedStatusChanges[orderDetail.status]?.includes(status as OrderStatus)) {
        return json({ 
          error: `Vous ne pouvez pas changer le statut de "${orderDetail.status}" à "${status}"` 
        }, { status: 400 });
      }
    } else if (locals.user?.role === 'client') {
      // Les clients ne peuvent annuler que leurs propres commandes en attente
      if (orderDetail.clientId !== locals.user?.id) {
        return json({ error: 'Non autorisé' }, { status: 403 });
      }
      
      if (status !== 'cancelled' || orderDetail.status !== 'pending') {
        return json({ error: 'Vous ne pouvez qu\'annuler une commande en attente' }, { status: 400 });
      }
    } else {
      return json({ error: 'Non autorisé' }, { status: 403 });
    }
    
    // Préparer les données de mise à jour
    const updateData: {
      status: OrderStatus;
      updatedAt: Date;
      trackingNumber?: string;
    } = {
      status: status as OrderStatus,
      updatedAt: new Date()
    };
    
    // Ajouter le numéro de suivi si fourni et si le statut est "shipped"
    if (status === 'shipped' && trackingNumber) {
      updateData.trackingNumber = trackingNumber;
    }
    
    // Mettre à jour la commande
    const [updatedOrder] = await db.update(order)
      .set(updateData)
      .where(eq(order.id, params.id))
      .returning();
    
    return json(updatedOrder);
  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut de la commande:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
