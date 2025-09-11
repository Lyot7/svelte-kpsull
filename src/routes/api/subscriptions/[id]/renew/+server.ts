import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { subscription } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';
import { auth } from '$lib/server/auth';

// POST /api/subscriptions/[id]/renew - Renouveler un abonnement
export const POST: RequestHandler = async ({ params, locals }) => {
  const session = await locals.auth.validate();
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    // Vérifier que l'abonnement existe et appartient à l'utilisateur
    const existingSubscription = await db.select()
      .from(subscription)
      .where(
        and(
          eq(subscription.id, params.id),
          eq(subscription.userId, session.user.userId)
        )
      )
      .limit(1);
    
    if (existingSubscription.length === 0) {
      return json({ error: 'Abonnement non trouvé ou non autorisé' }, { status: 404 });
    }
    
    // Calculer les nouvelles dates
    const currentSubscription = existingSubscription[0];
    const startDate = new Date();
    const endDate = new Date();
    
    if (currentSubscription.type === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }
    
    // Mettre à jour l'abonnement
    const [updatedSubscription] = await db.update(subscription)
      .set({
        status: 'active',
        startDate,
        endDate
      })
      .where(eq(subscription.id, params.id))
      .returning();
    
    return json(updatedSubscription);
  } catch (error) {
    console.error('Erreur lors du renouvellement de l\'abonnement:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
