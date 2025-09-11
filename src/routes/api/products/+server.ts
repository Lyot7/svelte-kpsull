import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { product } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

// GET /api/products - Récupérer tous les produits du créateur connecté
export const GET: RequestHandler = async ({ locals }) => {
  const session = locals.session;
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    const products = await db.select()
      .from(product)
      .where(eq(product.creatorId, locals.user?.id || ''))
      .orderBy(product.createdAt);
    
    return json(products);
  } catch (error) {
    console.error('Erreur lors de la récupération des produits:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};

// POST /api/products - Créer un nouveau produit
export const POST: RequestHandler = async ({ request, locals }) => {
  const session = locals.session;
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  // Vérifier que l'utilisateur est un créateur
  if (locals.user?.role !== 'creator') {
    return json({ error: 'Seuls les créateurs peuvent ajouter des produits' }, { status: 403 });
  }
  
  try {
    const productData = await request.json();
    
    // Validation des données
    if (!productData.name || !productData.price || !productData.categoryId) {
      return json({ error: 'Données incomplètes' }, { status: 400 });
    }
    
    // Créer un slug à partir du nom
    const slug = productData.name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-') + '-' + Date.now().toString().slice(-6);
    
    // Insérer le produit
    const [newProduct] = await db.insert(product).values({
      creatorId: locals.user?.id || '',
      name: productData.name,
      description: productData.description || '',
      price: productData.price,
      categoryId: productData.categoryId,
      images: productData.images || [],
      stock: productData.stock || 0,
      isActive: productData.isActive !== undefined ? productData.isActive : true,
      slug: slug,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    
    return json(newProduct, { status: 201 });
  } catch (error) {
    console.error('Erreur lors de la création du produit:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
