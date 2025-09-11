import { json } from '@sveltejs/kit';
import { authenticateUser, createSession, generateSessionToken, setSessionTokenCookie } from '$lib/server/auth';
import type { SimplifiedRequestEvent } from '$lib/server/auth-types';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, cookies }) => {
  try {
    const { email, password } = await request.json();
    
    // Validation des champs
    if (!email || !password) {
      return json({ error: 'Email et mot de passe requis' }, { status: 400 });
    }
    
    // Authentification
    const user = await authenticateUser(email, password);
    if (!user) {
      return json({ error: 'Email ou mot de passe incorrect' }, { status: 401 });
    }
    
    // Création de la session
    const sessionToken = generateSessionToken();
    const session = await createSession(sessionToken, user.id);
    
    // Définition du cookie de session
    const requestEvent: SimplifiedRequestEvent = { 
      cookies,
      url: new URL(request.url)
    };
    setSessionTokenCookie(requestEvent, sessionToken, session.expiresAt);
    
    return json({ 
      success: true, 
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        isEmailVerified: user.isEmailVerified
      }
    });
    
  } catch (error) {
    console.error('Login error:', error);
    return json({ error: 'Erreur interne du serveur' }, { status: 500 });
  }
};
