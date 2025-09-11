import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { cartItem, product } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';

export const POST: RequestHandler = async ({ request, locals }) => {
  const session = locals.session;
  
  if (!session || !locals.user) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    const { localCartItems } = await request.json();
    
    if (!Array.isArray(localCartItems)) {
      return json({ error: 'Format de panier invalide' }, { status: 400 });
    }
    
    const transferredItems = [];
    const errors = [];
    
    for (const localItem of localCartItems) {
      try {
        // Vérifier que le produit existe et est actif
        const existingProduct = await db
          .select()
          .from(product)
          .where(and(
            eq(product.id, localItem.productId),
            eq(product.isActive, true)
          ))
          .limit(1);
        
        if (existingProduct.length === 0) {
          errors.push(`Produit ${localItem.name} non trouvé ou inactif`);
          continue;
        }
        
        // Vérifier si l'article est déjà dans le panier de l'utilisateur
        const existingCartItem = await db
          .select()
          .from(cartItem)
          .where(and(
            eq(cartItem.userId, locals.user.id),
            eq(cartItem.productId, localItem.productId)
          ))
          .limit(1);
        
        if (existingCartItem.length > 0) {
          // Mettre à jour la quantité en ajoutant celle du panier local
          const newQuantity = existingCartItem[0].quantity + localItem.quantity;
          const [updatedItem] = await db
            .update(cartItem)
            .set({ quantity: newQuantity })
            .where(eq(cartItem.id, existingCartItem[0].id))
            .returning();
          
          transferredItems.push(updatedItem);
        } else {
          // Ajouter un nouvel article
          const [newItem] = await db
            .insert(cartItem)
            .values({
              userId: locals.user.id,
              productId: localItem.productId,
              quantity: localItem.quantity
            })
            .returning();
          
          transferredItems.push(newItem);
        }
      } catch (itemError) {
        console.error(`Erreur lors du transfert de l'article ${localItem.name}:`, itemError);
        errors.push(`Erreur lors du transfert de ${localItem.name}`);
      }
    }
    
    return json({
      success: true,
      transferredItems: transferredItems.length,
      errors: errors.length > 0 ? errors : undefined
    });
    
  } catch (error) {
    console.error('Erreur lors du transfert du panier:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
