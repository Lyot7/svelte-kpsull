import { browser } from '$app/environment';

/**
 * Récupère le domaine de l'application de manière dynamique
 * Fonctionne en client et serveur
 */
export function getDomain(): string {
  if (browser) {
    // Côté client
    return `${window.location.protocol}//${window.location.host}`;
  } else {
    // Côté serveur - utiliser les variables d'environnement ou localhost par défaut
    return process.env.PUBLIC_DOMAIN || 'http://localhost:5173';
  }
}

/**
 * Configuration des prix d'abonnement
 */
export const SUBSCRIPTION_PRICES = {
  monthly: 100, // 100€ par mois
  annual: 1000  // 1000€ par an
} as const;

/**
 * Formate un prix en euros
 */
export function formatPrice(price: number): string {
  return `${price}€`;
}

/**
 * Convertit un prix en centimes pour Stripe
 */
export function toStripeCents(price: number): number {
  return Math.round(price * 100);
}

/**
 * Convertit des centimes Stripe en euros
 */
export function fromStripeCents(cents: number): number {
  return cents / 100;
}
