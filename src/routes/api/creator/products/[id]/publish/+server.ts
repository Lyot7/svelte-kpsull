import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { product } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';
import { checkCreatorSubscription } from '$lib/utils/subscription-access';

export const POST: RequestHandler = async ({ params, request, locals }) => {
  const session = locals.session;
  
  if (!session || !locals.user) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  if (locals.user.role !== 'creator') {
    return json({ error: 'Accès refusé' }, { status: 403 });
  }

  const productId = params.id;
  if (!productId) {
    return json({ error: 'ID du produit requis' }, { status: 400 });
  }

  try {
    const { isActive } = await request.json();
    
    // Vérifier que le produit appartient au créateur
    const existingProduct = await db.select()
      .from(product)
      .where(and(
        eq(product.id, productId),
        eq(product.creatorId, locals.user.id)
      ))
      .limit(1);
    
    if (existingProduct.length === 0) {
      return json({ error: 'Produit non trouvé' }, { status: 404 });
    }

    // Si on essaie de publier, vérifier l'abonnement
    if (isActive) {
      const access = await checkCreatorSubscription(locals.user.id);
      if (!access.canPublishProducts) {
        return json({
          error: access.reason || 'Un abonnement actif est requis pour publier vos produits',
          subscriptionStatus: access.subscriptionStatus
        }, { status: 403 });
      }
    }

    // Mettre à jour le statut du produit
    const [updatedProduct] = await db.update(product)
      .set({ 
        isActive: Boolean(isActive),
        updatedAt: new Date()
      })
      .where(and(
        eq(product.id, productId),
        eq(product.creatorId, locals.user.id)
      ))
      .returning({
        id: product.id,
        name: product.name,
        isActive: product.isActive,
        updatedAt: product.updatedAt
      });

    return json({
      ...updatedProduct,
      message: isActive ? 'Produit publié avec succès' : 'Produit retiré de la vente'
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour du produit:', error);
    return json({ error: 'Erreur serveur lors de la mise à jour du produit' }, { status: 500 });
  }
};
