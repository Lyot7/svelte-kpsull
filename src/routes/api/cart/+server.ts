import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { cartItem, product } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';

export const GET: RequestHandler = async ({ locals }) => {
  const session = locals.session;
  
  if (!session || !locals.user) {
    return json({ items: [], total: 0 });
  }
  
  try {
    // Récupérer les articles du panier avec les détails des produits
    const cartItems = await db
      .select({
        id: cartItem.id,
        quantity: cartItem.quantity,
        productId: cartItem.productId,
        product: {
          id: product.id,
          name: product.name,
          price: product.price,
          images: product.images,
          isActive: product.isActive
        }
      })
      .from(cartItem)
      .innerJoin(product, eq(cartItem.productId, product.id))
      .where(and(
        eq(cartItem.userId, locals.user.id),
        eq(product.isActive, true)
      ));
    
    // Calculer le total
    const total = cartItems.reduce((sum, item) => {
      return sum + (parseFloat(item.product.price) * item.quantity);
    }, 0);
    
    return json({
      items: cartItems,
      total: total.toFixed(2)
    });
    
  } catch (error) {
    console.error('Erreur lors de la récupération du panier:', error);
    return json({ items: [], total: 0 });
  }
};

export const POST: RequestHandler = async ({ request, locals }) => {
  const session = locals.session;
  
  if (!session || !locals.user) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    const { productId, quantity = 1 } = await request.json();
    
    if (!productId) {
      return json({ error: 'ID du produit requis' }, { status: 400 });
    }
    
    // Vérifier que le produit existe et est actif
    const existingProduct = await db
      .select()
      .from(product)
      .where(and(
        eq(product.id, productId),
        eq(product.isActive, true)
      ))
      .limit(1);
    
    if (existingProduct.length === 0) {
      return json({ error: 'Produit non trouvé ou inactif' }, { status: 404 });
    }
    
    // Vérifier si l'article est déjà dans le panier
    const existingCartItem = await db
      .select()
      .from(cartItem)
      .where(and(
        eq(cartItem.userId, locals.user.id),
        eq(cartItem.productId, productId)
      ))
      .limit(1);
    
    if (existingCartItem.length > 0) {
      // Mettre à jour la quantité
      const [updatedItem] = await db
        .update(cartItem)
        .set({ quantity: existingCartItem[0].quantity + quantity })
        .where(eq(cartItem.id, existingCartItem[0].id))
        .returning();
      
      return json(updatedItem);
    } else {
      // Ajouter un nouvel article
      const [newItem] = await db
        .insert(cartItem)
        .values({
          userId: locals.user.id,
          productId,
          quantity
        })
        .returning();
      
      return json(newItem, { status: 201 });
    }
    
  } catch (error) {
    console.error('Erreur lors de l\'ajout au panier:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};

export const DELETE: RequestHandler = async ({ request, locals }) => {
  const session = locals.session;
  
  if (!session || !locals.user) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    const { productId } = await request.json();
    
    if (!productId) {
      return json({ error: 'ID du produit requis' }, { status: 400 });
    }
    
    // Supprimer l'article du panier
    await db
      .delete(cartItem)
      .where(and(
        eq(cartItem.userId, locals.user.id),
        eq(cartItem.productId, productId)
      ));
    
    return json({ success: true });
    
  } catch (error) {
    console.error('Erreur lors de la suppression du panier:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};

export const PATCH: RequestHandler = async ({ request, locals }) => {
  const session = locals.session;
  
  if (!session || !locals.user) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    const { productId, quantity } = await request.json();
    
    if (!productId || quantity === undefined) {
      return json({ error: 'ID du produit et quantité requis' }, { status: 400 });
    }
    
    if (quantity <= 0) {
      // Supprimer l'article si la quantité est 0 ou négative
      await db
        .delete(cartItem)
        .where(and(
          eq(cartItem.userId, locals.user.id),
          eq(cartItem.productId, productId)
        ));
      
      return json({ success: true });
    }
    
    // Mettre à jour la quantité
    const [updatedItem] = await db
      .update(cartItem)
      .set({ quantity })
      .where(and(
        eq(cartItem.userId, locals.user.id),
        eq(cartItem.productId, productId)
      ))
      .returning();
    
    return json(updatedItem);
    
  } catch (error) {
    console.error('Erreur lors de la mise à jour du panier:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
