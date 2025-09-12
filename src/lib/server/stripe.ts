import Stripe from 'stripe';
import { env } from '$env/dynamic/private';

if (!env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set in environment variables');
}

// Configuration Stripe côté serveur
export const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: '2025-08-27.basil', // Version la plus récente
  typescript: true,
});

// Types pour les paiements
export interface PaymentIntentData {
  amount: number; // Montant en centimes
  currency: string;
  metadata: {
    orderId?: string;
    userId?: string;
    creatorId?: string;
    commission?: string;
    shipping?: string;
  };
}

export interface SubscriptionData {
  priceId: string;
  customerId: string;
  metadata: {
    userId: string;
    plan: 'monthly' | 'yearly';
  };
}

// Utilitaires pour les montants
export const formatAmountForStripe = (amount: number): number => {
  return Math.round(amount * 100); // Convertir en centimes
};

export const formatAmountFromStripe = (amount: number): number => {
  return amount / 100; // Convertir en euros
};

// Configuration des webhooks
export const constructWebhookEvent = (payload: string | Buffer, signature: string) => {
  if (!env.STRIPE_WEBHOOK_SECRET) {
    throw new Error('STRIPE_WEBHOOK_SECRET is not set');
  }
  
  return stripe.webhooks.constructEvent(payload, signature, env.STRIPE_WEBHOOK_SECRET);
};
