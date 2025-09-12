import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { env } from '$env/dynamic/private';

export const GET: RequestHandler = async () => {
  return json({
    stripeMonthlyPriceId: env.STRIPE_MONTHLY_PRICE_ID,
    stripeAnnualPriceId: env.STRIPE_ANNUAL_PRICE_ID,
    stripeProductId: env.STRIPE_PRODUCT_ID,
    publicDomain: env.PUBLIC_DOMAIN,
    hasStripeSecret: !!env.STRIPE_SECRET_KEY,
    hasStripeWebhook: !!env.STRIPE_WEBHOOK_SECRET
  });
};
