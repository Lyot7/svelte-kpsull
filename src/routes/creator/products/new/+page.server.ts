import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { category, product } from '$lib/server/db/schema';
import { eq, count, sql } from 'drizzle-orm';

export const load = (async ({ locals }) => {
  const session = locals.session;
  
  if (!session) {
    throw redirect(302, '/auth/login');
  }
  
  if (locals.user?.role !== 'creator') {
    throw redirect(302, '/');
  }
  
  // Récupérer les catégories pour le formulaire
  const categories = await db.select().from(category).orderBy(category.name);
  
  // Récupérer les statistiques du créateur
  const productsCount = await db.select({ count: sql`count(*)` })
    .from(product)
    .where(eq(product.creatorId, locals.user?.id || ''));
  
  // Récupérer le nombre de commandes (à implémenter avec la vraie logique)
  // Pour l'instant, on renvoie 0
  const ordersCount = 0;
  
  return {
    user: {
      id: locals.user?.id,
      firstName: locals.user?.firstName,
      lastName: locals.user?.lastName,
      email: locals.user?.email,
      role: locals.user?.role,
      isEmailVerified: locals.user?.isEmailVerified
    },
    categories,
    stats: {
      productsCount: Number(productsCount[0].count) || 0,
      ordersCount
    }
  };
}) satisfies PageServerLoad;
