import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { subscription } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';
import { auth } from '$lib/server/auth';
import type { SubscriptionType } from '../../../../../domain/entities/subscription';

// POST /api/subscriptions/[id]/change-plan - Changer le plan d'un abonnement
export const POST: RequestHandler = async ({ params, request, locals }) => {
  const session = await locals.auth.validate();
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    // Récupérer les données de la requête
    const { newType } = await request.json();
    
    // Valider le type
    if (!newType || !['monthly', 'annual'].includes(newType)) {
      return json({ error: 'Type d\'abonnement invalide' }, { status: 400 });
    }
    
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
    
    const currentSubscription = existingSubscription[0];
    
    // Si le type est le même, ne rien faire
    if (currentSubscription.type === newType) {
      return json({ error: 'Vous êtes déjà sur ce plan' }, { status: 400 });
    }
    
    // Déterminer le prix en fonction du type
    const price = newType === 'monthly' ? 100.00 : 1000.00;
    
    // Calculer les nouvelles dates
    const startDate = new Date();
    const endDate = new Date();
    
    if (newType === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }
    
    // Mettre à jour l'abonnement
    const [updatedSubscription] = await db.update(subscription)
      .set({
        type: newType as SubscriptionType,
        price,
        startDate,
        endDate,
        status: 'active'
      })
      .where(eq(subscription.id, params.id))
      .returning();
    
    return json(updatedSubscription);
  } catch (error) {
    console.error('Erreur lors du changement de plan:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
