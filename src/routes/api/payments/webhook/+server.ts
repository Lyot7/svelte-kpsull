import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { constructWebhookEvent } from '$lib/server/stripe';
import { db } from '$lib/server/db';
import { order, orderItem, cartItem } from '$lib/server/db/schema';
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

    // Traiter les événements Stripe
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        const metadata = paymentIntent.metadata;

        // Créer la commande en base de données
        const newOrder = await db.insert(order).values({
          clientId: metadata.userId,
          totalAmount: (paymentIntent.amount / 100).toString(),
          platformCommission: metadata.commission,
          shippingCost: '0.00', // TODO: Calculer le coût de livraison
          shippingProvider: 'colissimo',
          shippingAddressId: crypto.randomUUID(), // TODO: Créer une vraie adresse
          status: 'paid',
          stripePaymentIntentId: paymentIntent.id,
        }).returning();

        // Ajouter les articles de la commande
        const orderItems = JSON.parse(metadata.orderItems);
        for (const item of orderItems) {
          await db.insert(orderItem).values({
            orderId: newOrder[0].id,
            productId: item.productId,
            creatorId: item.creatorId || metadata.userId, // TODO: Récupérer le vrai creatorId
            quantity: item.quantity,
            unitPrice: item.price.toString(),
            totalPrice: (item.price * item.quantity).toString(),
          });
        }

        // Vider le panier de l'utilisateur
        await db.delete(cartItem).where(eq(cartItem.userId, metadata.userId));

        console.log('Commande créée avec succès:', newOrder[0].id);
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        console.log('Paiement échoué:', paymentIntent.id);
        break;
      }

      default:
        console.log(`Événement non géré: ${event.type}`);
    }

    return json({ received: true });
  } catch (err) {
    console.error('Erreur webhook Stripe:', err);
    return error(400, { message: 'Erreur de traitement du webhook' });
  }
};
