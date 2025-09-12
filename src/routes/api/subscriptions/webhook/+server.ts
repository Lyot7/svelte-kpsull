import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { constructWebhookEvent } from '$lib/server/stripe';
import { db } from '$lib/server/db';
import { subscription as subscriptionTable } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const POST: RequestHandler = async ({ request }) => {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      return error(400, { message: 'Signature manquante' });
    }

    // Vérifier la signature du webhook
    const event = constructWebhookEvent(body, signature);

    // Traiter les événements Stripe liés aux abonnements
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as {
          mode: string;
          subscription?: string;
          metadata?: {
            userId?: string;
            plan?: string;
          };
        };
        
        if (session.mode === 'subscription' && session.subscription) {
          const subscriptionId = session.subscription;
          const metadata = session.metadata;

          if (metadata?.userId && metadata?.plan) {
            // Créer l'abonnement en base de données
            await db.insert(subscriptionTable).values({
              userId: metadata.userId,
              type: metadata.plan === 'monthly' ? 'monthly' : 'annual',
              status: 'active',
              startDate: new Date(),
              endDate: new Date(Date.now() + (metadata.plan === 'monthly' ? 30 : 365) * 24 * 60 * 60 * 1000),
              price: (metadata.plan === 'monthly' ? '99.99' : '999.99'),
              stripeSubscriptionId: subscriptionId,
              createdAt: new Date(),
              updatedAt: new Date()
            });

            console.log('Abonnement créé avec succès:', metadata.userId, metadata.plan);
          }
        }
        break;
      }

      case 'customer.subscription.updated': {
        const stripeSubscription = event.data.object as {
          id: string;
          status: string;
          metadata?: {
            userId?: string;
          };
        };
        const metadata = stripeSubscription.metadata;

        if (metadata?.userId) {
          // Mettre à jour l'abonnement en base de données
          await db
            .update(subscriptionTable)
            .set({
              status: stripeSubscription.status === 'active' ? 'active' : 'inactive',
              updatedAt: new Date()
            })
            .where(eq(subscriptionTable.stripeSubscriptionId, stripeSubscription.id));

          console.log('Abonnement mis à jour:', metadata.userId, stripeSubscription.status);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const stripeSubscription = event.data.object as {
          id: string;
          metadata?: {
            userId?: string;
          };
        };
        const metadata = stripeSubscription.metadata;

        if (metadata?.userId) {
          // Marquer l'abonnement comme expiré
          await db
            .update(subscriptionTable)
            .set({
              status: 'expired',
              updatedAt: new Date()
            })
            .where(eq(subscriptionTable.stripeSubscriptionId, stripeSubscription.id));

          console.log('Abonnement supprimé:', metadata.userId);
        }
        break;
      }

      default:
        console.log(`Événement d'abonnement non géré: ${event.type}`);
    }

    return json({ received: true });
  } catch (err) {
    console.error('Erreur webhook abonnement Stripe:', err);
    return error(400, { message: 'Erreur de traitement du webhook' });
  }
};
