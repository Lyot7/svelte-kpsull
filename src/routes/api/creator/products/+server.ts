import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { product } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { checkCreatorSubscription, requireActiveSubscription } from '$lib/utils/subscription-access';

export const POST: RequestHandler = async ({ request, locals }) => {
  const session = locals.session;
  
  if (!session || !locals.user) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  if (locals.user.role !== 'creator') {
    return json({ error: 'Accès refusé' }, { status: 403 });
  }

  // Vérifier l'abonnement du créateur
  const access = await checkCreatorSubscription(locals.user.id);
  
  try {
    const data = await request.json();
    
    // Validation des données
    const { name, description, price, stock, categoryId, images, isActive } = data;
    
    if (!name || !description || !price || !categoryId) {
      return json({ error: 'Tous les champs obligatoires doivent être remplis' }, { status: 400 });
    }
    
    if (typeof price !== 'number' || price <= 0) {
      return json({ error: 'Le prix doit être un nombre positif' }, { status: 400 });
    }
    
    if (typeof stock !== 'number' || stock < 0) {
      return json({ error: 'Le stock doit être un nombre positif ou zéro' }, { status: 400 });
    }
    
    // Créer le slug à partir du nom
    const slug = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Supprimer les accents
      .replace(/[^a-z0-9\s-]/g, '') // Garder seulement lettres, chiffres, espaces et tirets
      .replace(/\s+/g, '-') // Remplacer les espaces par des tirets
      .replace(/-+/g, '-') // Supprimer les tirets multiples
      .trim();
    
    // Vérifier que le slug est unique
    const existingProduct = await db.select()
      .from(product)
      .where(eq(product.slug, slug))
      .limit(1);
    
    if (existingProduct.length > 0) {
      return json({ error: 'Un produit avec ce nom existe déjà' }, { status: 400 });
    }
    
    // Déterminer si le produit peut être actif
    const canPublish = access.canPublishProducts;
    const productIsActive = canPublish ? (isActive !== false) : false;
    
    // Créer le produit
    const [newProduct] = await db.insert(product).values({
      creatorId: locals.user.id,
      categoryId,
      name: name.trim(),
      description: description.trim(),
      price: price.toString(),
      images: images || [],
      stock: stock,
      isActive: productIsActive,
      slug
    }).returning({
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      slug: product.slug,
      isActive: product.isActive,
      createdAt: product.createdAt
    });
    
    return json({
      ...newProduct,
      subscriptionInfo: {
        canPublish: canPublish,
        subscriptionStatus: access.subscriptionStatus,
        message: canPublish ? null : 'Produit créé mais non publié. Un abonnement actif est requis pour publier vos produits.'
      }
    }, { status: 201 });
    
  } catch (error) {
    console.error('Erreur lors de la création du produit:', error);
    return json({ error: 'Erreur serveur lors de la création du produit' }, { status: 500 });
  }
};

export const GET: RequestHandler = async ({ locals, url }) => {
  const session = locals.session;
  
  if (!session || !locals.user) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  if (locals.user.role !== 'creator') {
    return json({ error: 'Accès refusé' }, { status: 403 });
  }
  
  try {
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const offset = (page - 1) * limit;
    
    // Récupérer les produits du créateur
    const products = await db.select()
      .from(product)
      .where(eq(product.creatorId, locals.user.id))
      .limit(limit)
      .offset(offset)
      .orderBy(product.createdAt);
    
    return json(products);
    
  } catch (error) {
    console.error('Erreur lors de la récupération des produits:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
