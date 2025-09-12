import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { stripe } from '$lib/server/stripe';
import { db } from '$lib/server/db';
import { subscription as subscriptionTable, user } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const GET: RequestHandler = async ({ url, locals }) => {
  try {
    // Vérifier l'authentification
    if (!locals.user) {
      return json({ error: 'Non authentifié' }, { status: 401 });
    }

    const sessionId = url.searchParams.get('session_id');
    
    if (!sessionId) {
      return json({ error: 'ID de session manquant' }, { status: 400 });
    }

    // Récupérer la session Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    
    if (!session) {
      return json({ error: 'Session de paiement non trouvée' }, { status: 404 });
    }

    // Vérifier que la session appartient à l'utilisateur connecté
    if (session.metadata?.userId !== locals.user.id) {
      return json({ error: 'Session de paiement non autorisée' }, { status: 403 });
    }

    // Vérifier le statut de la session
    if (session.payment_status !== 'paid') {
      return json({ error: 'Paiement non confirmé' }, { status: 400 });
    }

    // Récupérer l'abonnement Stripe
    const stripeSubscription = await stripe.subscriptions.retrieve(session.subscription as string);
    
    if (!stripeSubscription) {
      return json({ error: 'Abonnement Stripe non trouvé' }, { status: 404 });
    }

    // Vérifier si l'abonnement existe déjà en base
    const existingSubscription = await db
      .select()
      .from(subscriptionTable)
      .where(eq(subscriptionTable.stripeSubscriptionId, stripeSubscription.id))
      .limit(1);

    if (existingSubscription.length > 0) {
      // L'abonnement existe déjà, retourner les détails
      return json({
        success: true,
        subscription: {
          id: existingSubscription[0].id,
          plan: existingSubscription[0].type,
          status: existingSubscription[0].status,
          startDate: existingSubscription[0].startDate,
          endDate: existingSubscription[0].endDate
        }
      });
    }

    // Créer l'abonnement en base de données
    const startDate = new Date(stripeSubscription.current_period_start * 1000);
    const endDate = new Date(stripeSubscription.current_period_end * 1000);
    
    const newSubscription = await db
      .insert(subscriptionTable)
      .values({
        userId: locals.user.id,
        type: session.metadata.plan === 'monthly' ? 'monthly' : 'annual',
        status: 'active',
        startDate,
        endDate,
        stripeSubscriptionId: stripeSubscription.id,
        stripeCustomerId: stripeSubscription.customer as string,
        price: session.metadata.plan === 'monthly' ? 9999 : 99999, // Prix en centimes
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();

    // Mettre à jour le statut de l'utilisateur si nécessaire
    await db
      .update(user)
      .set({ 
        updatedAt: new Date()
      })
      .where(eq(user.id, locals.user.id));

    return json({
      success: true,
      subscription: {
        id: newSubscription[0].id,
        plan: newSubscription[0].type,
        status: newSubscription[0].status,
        startDate: newSubscription[0].startDate,
        endDate: newSubscription[0].endDate
      }
    });

  } catch (error) {
    console.error('Erreur lors de la vérification du paiement:', error);
    return json({ 
      error: 'Erreur lors de la vérification du paiement' 
    }, { status: 500 });
  }
};
