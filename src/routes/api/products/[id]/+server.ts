import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { product } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';

// GET /api/products/[id] - Récupérer un produit spécifique
export const GET: RequestHandler = async ({ params, locals }) => {
  const session = locals.session;
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    const productItem = await db.select()
      .from(product)
      .where(eq(product.id, params.id))
      .limit(1);
    
    if (productItem.length === 0) {
      return json({ error: 'Produit non trouvé' }, { status: 404 });
    }
    
    // Vérifier que le produit appartient au créateur connecté
    if (productItem[0].creatorId !== locals.user?.id) {
      return json({ error: 'Non autorisé' }, { status: 403 });
    }
    
    return json(productItem[0]);
  } catch (error) {
    console.error('Erreur lors de la récupération du produit:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};

// PATCH /api/products/[id] - Mettre à jour un produit
export const PATCH: RequestHandler = async ({ params, request, locals }) => {
  const session = locals.session;
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    // Vérifier que le produit existe et appartient au créateur
    const existingProduct = await db.select()
      .from(product)
      .where(
        and(
          eq(product.id, params.id),
          eq(product.creatorId, locals.user?.id || '')
        )
      )
      .limit(1);
    
    if (existingProduct.length === 0) {
      return json({ error: 'Produit non trouvé ou non autorisé' }, { status: 404 });
    }
    
    const updateData = await request.json();
    
    // Mettre à jour le produit
    const [updatedProduct] = await db.update(product)
      .set({
        ...updateData,
        updatedAt: new Date()
      })
      .where(eq(product.id, params.id))
      .returning();
    
    return json(updatedProduct);
  } catch (error) {
    console.error('Erreur lors de la mise à jour du produit:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};

// DELETE /api/products/[id] - Supprimer un produit
export const DELETE: RequestHandler = async ({ params, locals }) => {
  const session = locals.session;
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    // Vérifier que le produit existe et appartient au créateur
    const existingProduct = await db.select()
      .from(product)
      .where(
        and(
          eq(product.id, params.id),
          eq(product.creatorId, locals.user?.id || '')
        )
      )
      .limit(1);
    
    if (existingProduct.length === 0) {
      return json({ error: 'Produit non trouvé ou non autorisé' }, { status: 404 });
    }
    
    // Supprimer le produit
    await db.delete(product)
      .where(eq(product.id, params.id));
    
    return json({ success: true });
  } catch (error) {
    console.error('Erreur lors de la suppression du produit:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
