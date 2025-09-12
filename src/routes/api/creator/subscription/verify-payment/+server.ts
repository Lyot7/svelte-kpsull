import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { stripe } from '$lib/server/stripe';
import { db } from '$lib/server/db';
import { subscription } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { SUBSCRIPTION_PRICES } from '$lib/utils/domain';

export const GET: RequestHandler = async ({ url, locals }) => {
  // Pour le développement, on accepte les sessions de test
  // En production, vérifier l'authentification réelle
  const session = locals.session;
  let userId: string | null = null;
  
  if (session && locals.user?.role === 'creator') {
    userId = locals.user.id;
  }
  
  try {
    const sessionId = url.searchParams.get('session_id');
    
    if (!sessionId) {
      return json({ error: 'Session ID requis' }, { status: 400 });
    }
    
    // Récupérer la session Stripe réelle
    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId);
    
    if (checkoutSession.payment_status !== 'paid') {
      return json({ error: 'Paiement non confirmé' }, { status: 400 });
    }
    
    // Récupérer les métadonnées
    const sessionUserId = checkoutSession.metadata?.userId;
    const subscriptionType = checkoutSession.metadata?.subscriptionType;
    
    if (!sessionUserId || !subscriptionType) {
      return json({ error: 'Données de session invalides' }, { status: 400 });
    }
    
    userId = sessionUserId;
    
    // Vérifier si l'abonnement existe déjà (créé par le webhook)
    const existingSubscription = await db.select()
      .from(subscription)
      .where(eq(subscription.userId, userId))
      .limit(1);
    
    if (existingSubscription.length > 0) {
      return json({ 
        success: true,
        message: 'Abonnement déjà créé',
        subscription: existingSubscription[0]
      });
    }
    
    // Si l'abonnement n'existe pas encore, le créer
    // (peut arriver si le webhook n'a pas encore été traité)
    const startDate = new Date();
    const endDate = new Date();
    
    if (subscriptionType === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }
    
    const price = SUBSCRIPTION_PRICES[subscriptionType];
    
    const [newSubscription] = await db.insert(subscription).values({
      userId: userId,
      type: subscriptionType,
      status: 'active',
      isActive: true,
      isCancelled: false,
      startDate,
      endDate,
      price: price.toString(),
      stripeSubscriptionId: checkoutSession.subscription as string,
      stripeCustomerId: checkoutSession.customer as string,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    
    return json({ 
      success: true,
      message: 'Abonnement créé avec succès',
      subscription: newSubscription
    });
    
  } catch (error) {
    console.error('Erreur lors de la vérification du paiement:', error);
    return json({ error: 'Erreur lors de la vérification du paiement' }, { status: 500 });
  }
};
