import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { subscription } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';
import { auth } from '$lib/server/auth';

// POST /api/subscriptions/[id]/cancel - Annuler un abonnement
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
    
    // Vérifier que l'abonnement est actif
    if (existingSubscription[0].status !== 'active') {
      return json({ error: 'Cet abonnement n\'est pas actif' }, { status: 400 });
    }
    
    // Mettre à jour l'abonnement pour le marquer comme inactif
    const [updatedSubscription] = await db.update(subscription)
      .set({
        status: 'inactive'
      })
      .where(eq(subscription.id, params.id))
      .returning();
    
    return json(updatedSubscription);
  } catch (error) {
    console.error('Erreur lors de l\'annulation de l\'abonnement:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
