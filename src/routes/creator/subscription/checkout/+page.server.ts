import type { PageServerLoad } from './$types';
import { error, redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { subscription, user } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';

export const load: PageServerLoad = async ({ locals, url }) => {
  // Vérifier l'authentification
  if (!locals.user) {
    throw redirect(302, '/auth');
  }

  // Vérifier que l'utilisateur est un créateur
  if (locals.user.role !== 'creator') {
    throw error(403, { message: 'Accès réservé aux créateurs' });
  }

  const plan = url.searchParams.get('plan');
  if (!plan || !['monthly', 'yearly'].includes(plan)) {
    throw error(400, { message: 'Plan d\'abonnement invalide' });
  }

  // Vérifier si l'utilisateur a déjà un abonnement actif
  const existingSubscription = await db
    .select()
    .from(subscription)
    .where(
      and(
        eq(subscription.userId, locals.user.id),
        eq(subscription.status, 'active')
      )
    )
    .limit(1);

  if (existingSubscription.length > 0) {
    throw redirect(302, '/creator/subscription?message=already_subscribed');
  }

  // Récupérer les informations du créateur
  const creator = await db
    .select()
    .from(user)
    .where(eq(user.id, locals.user.id))
    .limit(1);

  if (creator.length === 0) {
    throw error(404, { message: 'Créateur non trouvé' });
  }

  return {
    user: locals.user,
    creator: creator[0],
    plan,
    prices: {
      monthly: 99.99,
      yearly: 999.99
    }
  };
};
