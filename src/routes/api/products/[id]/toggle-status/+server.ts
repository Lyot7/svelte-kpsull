import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { product } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';

// POST /api/products/[id]/toggle-status - Activer/désactiver un produit
export const POST: RequestHandler = async ({ params, locals }) => {
  const session = locals.session;
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    // Récupérer le produit actuel
    const currentProduct = await db.select()
      .from(product)
      .where(
        and(
          eq(product.id, params.id),
          eq(product.creatorId, locals.user?.id || '')
        )
      )
      .limit(1);
    
    if (currentProduct.length === 0) {
      return json({ error: 'Produit non trouvé ou non autorisé' }, { status: 404 });
    }
    
    const isCurrentlyActive = currentProduct[0].isActive;
    
    // Inverser le statut
    const [updatedProduct] = await db.update(product)
      .set({
        isActive: !isCurrentlyActive,
        updatedAt: new Date()
      })
      .where(eq(product.id, params.id))
      .returning();
    
    return json(updatedProduct);
  } catch (error) {
    console.error('Erreur lors du changement de statut du produit:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
