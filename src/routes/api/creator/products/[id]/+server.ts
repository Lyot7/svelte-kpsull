import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { product, category } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';

// GET - Récupérer un produit par ID
export const GET: RequestHandler = async ({ params, locals }) => {
  const session = locals.session;

  if (!session || !locals.user) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }

  if (locals.user.role !== 'creator') {
    return json({ error: 'Accès refusé' }, { status: 403 });
  }

  try {
    const productId = params.id;

    // Récupérer le produit avec sa catégorie
    const productData = await db
      .select({
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        images: product.images,
        isActive: product.isActive,
        categoryId: product.categoryId,
        slug: product.slug,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
        category: {
          id: category.id,
          name: category.name,
          type: category.type
        }
      })
      .from(product)
      .leftJoin(category, eq(product.categoryId, category.id))
      .where(
        and(
          eq(product.id, productId),
          eq(product.creatorId, locals.user.id)
        )
      )
      .limit(1);

    if (productData.length === 0) {
      return json({ error: 'Produit non trouvé' }, { status: 404 });
    }

    const productResult = productData[0];

    return json({
      ...productResult,
      price: Number(productResult.price) // Convertir le prix en nombre
    });

  } catch (err) {
    console.error('Erreur lors de la récupération du produit:', err);
    return json({ error: 'Erreur serveur lors de la récupération du produit' }, { status: 500 });
  }
};

// PUT - Mettre à jour un produit
export const PUT: RequestHandler = async ({ params, request, locals }) => {
  const session = locals.session;

  if (!session || !locals.user) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }

  if (locals.user.role !== 'creator') {
    return json({ error: 'Accès refusé' }, { status: 403 });
  }

  try {
    const productId = params.id;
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

    // Vérifier que le produit appartient au créateur
    const existingProduct = await db
      .select({ id: product.id, name: product.name })
      .from(product)
      .where(
        and(
          eq(product.id, productId),
          eq(product.creatorId, locals.user.id)
        )
      )
      .limit(1);

    if (existingProduct.length === 0) {
      return json({ error: 'Produit non trouvé' }, { status: 404 });
    }

    // Créer le slug à partir du nom
    const slug = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Supprimer les accents
      .replace(/[^a-z0-9\s-]/g, '') // Supprimer les caractères spéciaux sauf les tirets
      .trim()
      .replace(/\s+/g, '-'); // Remplacer les espaces par des tirets

    // Vérifier que le slug est unique (sauf pour le produit actuel)
    const slugCheck = await db
      .select({ id: product.id })
      .from(product)
      .where(
        and(
          eq(product.slug, slug),
          eq(product.creatorId, locals.user.id)
        )
      )
      .limit(1);

    if (slugCheck.length > 0 && slugCheck[0].id !== productId) {
      return json({ error: 'Un produit avec ce nom existe déjà' }, { status: 400 });
    }

    // Mettre à jour le produit
    const [updatedProduct] = await db
      .update(product)
      .set({
        name: name.trim(),
        description: description.trim(),
        price: price.toString(),
        stock: stock,
        categoryId,
        images: images || [],
        isActive: isActive !== false,
        slug,
        updatedAt: new Date()
      })
      .where(eq(product.id, productId))
      .returning({
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        slug: product.slug,
        isActive: product.isActive,
        updatedAt: product.updatedAt
      });

    return json({
      ...updatedProduct,
      price: Number(updatedProduct.price) // Convertir le prix en nombre
    });

  } catch (err) {
    console.error('Erreur lors de la mise à jour du produit:', err);
    return json({ error: 'Erreur serveur lors de la mise à jour du produit' }, { status: 500 });
  }
};
