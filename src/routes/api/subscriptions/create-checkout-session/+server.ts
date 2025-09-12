import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { stripe } from '$lib/server/stripe';
import { db } from '$lib/server/db';
import { user } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { env } from '$env/dynamic/private';

export const POST: RequestHandler = async ({ request, locals }) => {
  try {
    // Vérifier l'authentification
    if (!locals.user) {
      return error(401, { message: 'Non authentifié' });
    }

    // Vérifier que l'utilisateur est un créateur
    if (locals.user.role !== 'creator') {
      return error(403, { message: 'Accès réservé aux créateurs' });
    }

    const { plan, userId } = await request.json();

    if (!plan || !['monthly', 'yearly'].includes(plan)) {
      return error(400, { message: 'Plan d\'abonnement invalide' });
    }

    // Récupérer les informations du créateur
    const creator = await db
      .select()
      .from(user)
      .where(eq(user.id, locals.user.id))
      .limit(1);

    if (creator.length === 0) {
      return error(404, { message: 'Créateur non trouvé' });
    }

    // Définir les prix selon le plan
    const prices = {
      monthly: 9999, // 99.99€ en centimes
      yearly: 99999  // 999.99€ en centimes
    };

    // Créer la session de checkout Stripe
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: `Abonnement KPSULL Créateur - ${plan === 'monthly' ? 'Mensuel' : 'Annuel'}`,
              description: 'Accès complet aux fonctionnalités créateur de KPSULL',
            },
            unit_amount: prices[plan],
            recurring: {
              interval: plan === 'monthly' ? 'month' : 'year',
            },
          },
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `http://localhost:5173/creator/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `http://localhost:5173/creator/subscription?canceled=true`,
      customer_email: creator[0].email,
      metadata: {
        userId: locals.user.id,
        plan: plan,
        creatorName: `${creator[0].firstName} ${creator[0].lastName}`,
      },
      subscription_data: {
        metadata: {
          userId: locals.user.id,
          plan: plan,
        },
      },
    });

    return json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (err) {
    console.error('Erreur lors de la création de la session de checkout:', err);
    return error(500, { message: 'Erreur interne du serveur' });
  }
};
