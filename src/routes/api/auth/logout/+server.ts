import { json } from '@sveltejs/kit';
import { invalidateSession, deleteSessionTokenCookie, sessionCookieName } from '$lib/server/auth';
import type { SimplifiedRequestEvent } from '$lib/server/auth-types';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ cookies, locals }) => {
  try {
    // Récupérer le token de session
    const sessionToken = cookies.get(sessionCookieName);
    
    if (sessionToken && locals.session) {
      // Invalider la session dans la base de données
      await invalidateSession(locals.session.id);
    }
    
    // Supprimer le cookie de session
    const requestEvent: SimplifiedRequestEvent = { 
      cookies,
      url: new URL('http://localhost')
    };
    deleteSessionTokenCookie(requestEvent);
    
    return json({ success: true });
    
  } catch (error) {
    console.error('Logout error:', error);
    // Même en cas d'erreur, on supprime le cookie
    const requestEvent: SimplifiedRequestEvent = { 
      cookies,
      url: new URL('http://localhost')
    };
    deleteSessionTokenCookie(requestEvent);
    return json({ success: true });
  }
};
