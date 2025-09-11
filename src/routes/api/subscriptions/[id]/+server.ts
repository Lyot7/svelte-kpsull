import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { subscription } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';
import { auth } from '$lib/server/auth';

// GET /api/subscriptions/[id] - Récupérer un abonnement spécifique
export const GET: RequestHandler = async ({ params, locals }) => {
  const session = await locals.auth.validate();
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    // Récupérer l'abonnement
    const userSubscription = await db.select()
      .from(subscription)
      .where(eq(subscription.id, params.id))
      .limit(1);
    
    if (userSubscription.length === 0) {
      return json({ error: 'Abonnement non trouvé' }, { status: 404 });
    }
    
    // Vérifier que l'abonnement appartient à l'utilisateur connecté
    if (userSubscription[0].userId !== session.user.userId) {
      return json({ error: 'Non autorisé' }, { status: 403 });
    }
    
    return json(userSubscription[0]);
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'abonnement:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};

// PATCH /api/subscriptions/[id] - Mettre à jour un abonnement
export const PATCH: RequestHandler = async ({ params, request, locals }) => {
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
    
    const updateData = await request.json();
    
    // Mettre à jour l'abonnement
    const [updatedSubscription] = await db.update(subscription)
      .set(updateData)
      .where(eq(subscription.id, params.id))
      .returning();
    
    return json(updatedSubscription);
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'abonnement:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
