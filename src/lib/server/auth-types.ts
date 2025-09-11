import type { Cookies } from '@sveltejs/kit';

// Type simplifié pour les événements de requête dans les fonctions d'authentification
export interface SimplifiedRequestEvent {
  cookies: Cookies;
  url?: URL;
}
