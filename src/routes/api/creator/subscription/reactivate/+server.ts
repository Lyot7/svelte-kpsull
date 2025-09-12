import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { stripe } from '$lib/server/stripe';
import { db } from '$lib/server/db';
import { subscription } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const POST: RequestHandler = async ({ locals }) => {
  const session = locals.session;
  
  if (!session) {
    return json({ error: 'Non authentifié' }, { status: 401 });
  }

  try {
    // Récupérer l'abonnement annulé de l'utilisateur
    const [userSubscription] = await db.select()
      .from(subscription)
      .where(eq(subscription.userId, session.userId))
      .limit(1);

    if (!userSubscription) {
      return json({ error: 'Aucun abonnement trouvé' }, { status: 404 });
    }

    if (userSubscription.status !== 'cancelled') {
      return json({ error: 'L\'abonnement n\'est pas annulé' }, { status: 400 });
    }

    // Si l'abonnement a un ID Stripe, le réactiver via Stripe
    if (userSubscription.stripeSubscriptionId) {
      try {
        await stripe.subscriptions.update(userSubscription.stripeSubscriptionId, {
          cancel_at_period_end: false
        });
        console.log(`Abonnement Stripe ${userSubscription.stripeSubscriptionId} réactivé`);
      } catch (stripeError) {
        console.error('Erreur lors de la réactivation Stripe:', stripeError);
        // Continuer même si Stripe échoue, on met à jour la base de données
      }
    }

    // Réactiver l'abonnement dans la base de données
    const [updatedSubscription] = await db.update(subscription)
      .set({
        status: 'active',
        isCancelled: false,
        updatedAt: new Date()
      })
      .where(eq(subscription.id, userSubscription.id))
      .returning();

    return json({
      success: true,
      subscription: updatedSubscription,
      message: 'Votre abonnement a été réactivé avec succès !'
    });

  } catch (error) {
    console.error('Erreur lors de la réactivation de l\'abonnement:', error);
    return json({ error: 'Erreur lors de la réactivation de l\'abonnement' }, { status: 500 });
  }
};