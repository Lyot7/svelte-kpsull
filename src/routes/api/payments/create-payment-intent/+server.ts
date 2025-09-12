import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { stripe, formatAmountForStripe } from '$lib/server/stripe';
import { validateSession } from '$lib/server/auth';
import { db } from '$lib/server/db';
import { cartItem, order, orderItem, product } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';

export const POST: RequestHandler = async ({ request, locals }) => {
  try {
    // Vérifier l'authentification
    const sessionValidation = await validateSession(locals);
    if (!sessionValidation.user) {
      return error(401, { message: 'Non authentifié' });
    }

    const { cartItems, shippingAddress } = await request.json();

    if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
      return error(400, { message: 'Panier vide' });
    }

    // Calculer le total
    let totalAmount = 0;
    const orderItems = [];

    for (const item of cartItems) {
      const productData = await db
        .select()
        .from(product)
        .where(and(eq(product.id, item.productId), eq(product.isActive, true)))
        .limit(1);

      if (productData.length === 0) {
        return error(400, { message: `Produit ${item.productId} non trouvé ou inactif` });
      }

      const productPrice = parseFloat(productData[0].price);
      const itemTotal = productPrice * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        price: productPrice,
        name: productData[0].name,
        creatorId: productData[0].creatorId,
      });
    }

    // Ajouter la commission de 5%
    const commission = totalAmount * 0.05;
    const finalAmount = totalAmount + commission;

    // Créer l'intent de paiement Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: formatAmountForStripe(finalAmount),
      currency: 'eur',
      metadata: {
        userId: sessionValidation.user.id,
        commission: commission.toString(),
        orderItems: JSON.stringify(orderItems),
        shippingAddress: JSON.stringify(shippingAddress),
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return json({
      clientSecret: paymentIntent.client_secret,
      amount: finalAmount,
      commission,
    });
  } catch (err) {
    console.error('Erreur lors de la création du payment intent:', err);
    return error(500, { message: 'Erreur interne du serveur' });
  }
};
