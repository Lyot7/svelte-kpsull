import { loadStripe } from '@stripe/stripe-js';
import type { Stripe } from '@stripe/stripe-js';
import { env } from '$env/dynamic/public';

let stripePromise: Promise<Stripe | null>;

export const getStripe = () => {
  if (!stripePromise) {
    if (!env.PUBLIC_STRIPE_PUBLISHABLE_KEY) {
      throw new Error('PUBLIC_STRIPE_PUBLISHABLE_KEY is not set in environment variables');
    }
    
    stripePromise = loadStripe(env.PUBLIC_STRIPE_PUBLISHABLE_KEY);
  }
  
  return stripePromise;
};

// Types pour les éléments Stripe
export interface StripeElementsOptions {
  mode: 'payment' | 'subscription';
  amount?: number;
  currency?: string;
  appearance?: {
    theme: 'stripe' | 'night' | 'flat';
    variables?: {
      colorPrimary?: string;
      colorBackground?: string;
      colorText?: string;
      borderRadius?: string;
    };
  };
}

// Configuration par défaut pour KPSULL
export const defaultStripeOptions: StripeElementsOptions = {
  mode: 'payment',
  currency: 'eur',
  appearance: {
    theme: 'stripe',
    variables: {
      colorPrimary: '#ea580c', // Couleur primaire KPSULL
      colorBackground: '#ffffff',
      colorText: '#1f2937',
      borderRadius: '16px', // rounded-2xl
    },
  },
};
