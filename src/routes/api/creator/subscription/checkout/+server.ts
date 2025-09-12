import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { stripe } from '$lib/server/stripe';
import { db } from '$lib/server/db';
import { subscription } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { env } from '$env/dynamic/private';
import { SUBSCRIPTION_PRICES, toStripeCents, getDomain } from '$lib/utils/domain';

export const POST: RequestHandler = async ({ request, locals }) => {
  try {
    const body = await request.json();
    const { subscriptionType, userEmail, userId: bodyUserId, userRole: bodyUserRole } = body;
    
    // Vérifier l'authentification via session ou via userId dans le body
    let userId: string;
    
    if (locals.session && locals.user) {
      // Utilisateur connecté via session
      userId = locals.user.id;
      } else if (bodyUserId && bodyUserRole === 'creator') {
        // Vérifier si userId est fourni dans le body (pour le flux d'inscription)
        userId = bodyUserId;
      } else {
        return json({ error: 'Non authentifié ou rôle invalide' }, { status: 401 });
      }
    
    if (!subscriptionType || !userEmail) {
      return json({ error: 'Type d\'abonnement et email requis' }, { status: 400 });
    }
    
    // Vérifier si l'utilisateur a déjà un abonnement actif
    try {
      const existingSubscription = await db.select()
        .from(subscription)
        .where(eq(subscription.userId, userId))
        .limit(1);
      
      if (existingSubscription.length > 0) {
        return json({ error: 'Vous avez déjà un abonnement actif' }, { status: 400 });
      }
    } catch (dbError) {
      console.error('Erreur lors de la vérification de l\'abonnement existant:', dbError);
      // Continuer même en cas d'erreur de base de données
    }
    
    // Créer les prix dynamiquement si les price_id ne sont pas définis
    let priceId = subscriptionType === 'monthly' 
      ? env.STRIPE_MONTHLY_PRICE_ID
      : env.STRIPE_ANNUAL_PRICE_ID;
    
    // Si les price_id ne sont pas définis, créer les prix dynamiquement
    if (!priceId) {
      let productId = env.STRIPE_PRODUCT_ID;
      
      // Créer le produit s'il n'existe pas
      if (!productId) {
        try {
          const product = await stripe.products.create({
            name: 'KPSULL Creator Subscription',
            description: 'Abonnement créateur pour la plateforme KPSULL',
            type: 'service'
          });
          productId = product.id;
          console.log(`Produit créé dynamiquement: ${productId}`);
        } catch (error) {
          console.error('Erreur lors de la création du produit:', error);
          return json({ error: 'Erreur lors de la création du produit Stripe' }, { status: 500 });
        }
      }
      
      const amount = toStripeCents(SUBSCRIPTION_PRICES[subscriptionType as keyof typeof SUBSCRIPTION_PRICES]); // Convertir en centimes
      const interval = subscriptionType === 'monthly' ? 'month' : 'year';
      
      try {
        // Créer le prix dynamiquement
        const price = await stripe.prices.create({
          currency: 'eur',
          unit_amount: amount,
          recurring: { interval },
          product: productId,
          nickname: `KPSULL ${subscriptionType === 'monthly' ? 'Monthly' : 'Annual'}`
        });
        
        priceId = price.id;
        console.log(`Prix créé dynamiquement: ${priceId}`);
      } catch (error) {
        console.error('Erreur lors de la création du prix:', error);
        return json({ error: 'Erreur lors de la création du prix Stripe' }, { status: 500 });
      }
    }
    
    // Créer une vraie session Stripe Checkout
    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${getDomain()}/creator/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${getDomain()}/auth/register/creator`,
      customer_email: userEmail,
      metadata: {
        userId: userId,
        subscriptionType: subscriptionType,
      },
    });
    
    return json({ 
      url: checkoutSession.url,
      sessionId: checkoutSession.id 
    });
    
  } catch (error) {
    console.error('Erreur lors de la création de la session de paiement:', error);
    return json({ error: 'Erreur lors de la création du paiement' }, { status: 500 });
  }
};
