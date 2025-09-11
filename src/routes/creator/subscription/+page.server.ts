import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { subscription } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const load = (async ({ locals }) => {
  const session = locals.session;
  
  if (!session) {
    throw redirect(302, '/auth/login');
  }
  
  if (locals.user?.role !== 'creator') {
    throw redirect(302, '/');
  }
  
  // Récupérer l'abonnement actuel de l'utilisateur
  const userSubscription = await db.select()
    .from(subscription)
    .where(eq(subscription.userId, locals.user?.id || ''))
    .orderBy(subscription.createdAt)
    .limit(1);
  
  // Récupérer l'historique des paiements (à implémenter avec Stripe)
  // Pour l'instant, on renvoie un tableau vide
  const billingHistory: Array<{
    id: string;
    date: Date;
    amount: number;
    status: string;
    description: string;
  }> = [];
  
  return {
    user: locals.user ? {
      id: locals.user.id,
      firstName: locals.user.firstName,
      lastName: locals.user.lastName,
      email: locals.user.email,
      role: locals.user.role
    } : null,
    subscription: userSubscription.length > 0 ? userSubscription[0] : null,
    billingHistory
  };
}) satisfies PageServerLoad;
