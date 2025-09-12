import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { stripe } from '$lib/server/stripe';
import { db } from '$lib/server/db';
import { subscription } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { SUBSCRIPTION_PRICES } from '$lib/utils/domain';

export const POST: RequestHandler = async ({ request, url }) => {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    console.error('Missing stripe-signature header');
    return json({ error: 'Missing signature' }, { status: 400 });
  }

  let event;

  try {
    // Vérifier la signature du webhook
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || 'whsec_test'
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return json({ error: 'Invalid signature' }, { status: 400 });
  }

  console.log('Received Stripe webhook:', event.type);

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        console.log('Checkout session completed:', session.id);
        
        // Récupérer les métadonnées
        const userId = session.metadata?.userId;
        const subscriptionType = session.metadata?.subscriptionType;
        
        if (!userId || !subscriptionType) {
          console.error('Missing metadata in checkout session');
          break;
        }

        // Vérifier si l'abonnement existe déjà
        const existingSubscription = await db.select()
          .from(subscription)
          .where(eq(subscription.userId, userId))
          .limit(1);

        if (existingSubscription.length > 0) {
          console.log('Subscription already exists for user:', userId);
          break;
        }

        // Créer l'abonnement dans la base de données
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
          stripeSubscriptionId: session.subscription as string,
          stripeCustomerId: session.customer as string,
          createdAt: new Date(),
          updatedAt: new Date()
        }).returning();

        console.log('Subscription created:', newSubscription.id);
        break;
      }

      case 'customer.subscription.updated': {
        const subscriptionData = event.data.object;
        console.log('Subscription updated:', subscriptionData.id);
        
        // Mettre à jour le statut de l'abonnement
        await db.update(subscription)
          .set({
            status: subscriptionData.status,
            isActive: subscriptionData.status === 'active',
            updatedAt: new Date()
          })
          .where(eq(subscription.stripeSubscriptionId, subscriptionData.id));
        
        break;
      }

      case 'customer.subscription.deleted': {
        const subscriptionData = event.data.object;
        console.log('Subscription cancelled:', subscriptionData.id);
        
        // Marquer l'abonnement comme annulé
        await db.update(subscription)
          .set({
            status: 'cancelled',
            isActive: false,
            isCancelled: true,
            updatedAt: new Date()
          })
          .where(eq(subscription.stripeSubscriptionId, subscriptionData.id));
        
        break;
      }

      case 'customer.subscription.updated': {
        const subscriptionData = event.data.object;
        console.log('Subscription updated:', subscriptionData.id);
        
        // Mettre à jour le statut de l'abonnement
        await db.update(subscription)
          .set({
            status: subscriptionData.status === 'active' ? 'active' : 'cancelled',
            isCancelled: subscriptionData.cancel_at_period_end || subscriptionData.status === 'canceled',
            updatedAt: new Date()
          })
          .where(eq(subscription.stripeSubscriptionId, subscriptionData.id));
        
        break;
      }

      case 'customer.subscription.deleted': {
        const subscriptionData = event.data.object;
        console.log('Subscription deleted:', subscriptionData.id);
        
        // Marquer l'abonnement comme supprimé
        await db.update(subscription)
          .set({
            status: 'cancelled',
            isActive: false,
            isCancelled: true,
            updatedAt: new Date()
          })
          .where(eq(subscription.stripeSubscriptionId, subscriptionData.id));
        
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        console.log('Payment failed for invoice:', invoice.id);
        
        // Marquer l'abonnement comme en échec de paiement
        if (invoice.subscription) {
          await db.update(subscription)
            .set({
              status: 'past_due',
              isActive: false,
              updatedAt: new Date()
            })
            .where(eq(subscription.stripeSubscriptionId, invoice.subscription as string));
        }
        
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return json({ received: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return json({ error: 'Webhook processing failed' }, { status: 500 });
  }
};
