import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { product } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';

// POST /api/products/[id]/duplicate - Dupliquer un produit
export const POST: RequestHandler = async ({ params, locals }) => {
  const session = locals.session;
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    // Récupérer le produit à dupliquer
    const productToDuplicate = await db.select()
      .from(product)
      .where(
        and(
          eq(product.id, params.id),
          eq(product.creatorId, locals.user?.id || '')
        )
      )
      .limit(1);
    
    if (productToDuplicate.length === 0) {
      return json({ error: 'Produit non trouvé ou non autorisé' }, { status: 404 });
    }
    
    const originalProduct = productToDuplicate[0];
    
    // Créer un nouveau slug pour le produit dupliqué
    const slug = originalProduct.name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-') + '-copy-' + Date.now().toString().slice(-6);
    
    // Créer le produit dupliqué
    const [newProduct] = await db.insert(product).values({
      creatorId: locals.user?.id || '',
      name: `${originalProduct.name} (copie)`,
      description: originalProduct.description,
      price: originalProduct.price,
      categoryId: originalProduct.categoryId,
      images: originalProduct.images,
      stock: originalProduct.stock,
      isActive: false, // Désactivé par défaut pour éviter les doublons actifs
      slug: slug,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    
    return json(newProduct, { status: 201 });
  } catch (error) {
    console.error('Erreur lors de la duplication du produit:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
