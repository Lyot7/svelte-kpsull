import { json } from '@sveltejs/kit';
import { createUser, generateSessionToken, createSession, setSessionTokenCookie, getUserByEmail } from '$lib/server/auth';
import type { SimplifiedRequestEvent } from '$lib/server/auth-types';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, cookies }) => {
  try {
    const data = await request.json();
    const { firstName, lastName, email, password, phone, role, subscriptionType } = data;
    
    // Validation des champs obligatoires
    if (!firstName || !lastName || !email || !password || !role) {
      return json({ error: 'Tous les champs obligatoires doivent être remplis' }, { status: 400 });
    }
    
    // Validation du rôle
    if (!['client', 'creator'].includes(role)) {
      return json({ error: 'Rôle invalide' }, { status: 400 });
    }
    
    // Validation du mot de passe
    if (password.length < 8) {
      return json({ error: 'Le mot de passe doit contenir au moins 8 caractères' }, { status: 400 });
    }
    
    // Validation de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return json({ error: 'Adresse email invalide' }, { status: 400 });
    }
    
    // Vérifier si l'email existe déjà
    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return json({ error: 'Cette adresse email est déjà utilisée' }, { status: 409 });
    }
    
    // Validation spécifique aux créateurs
    if (role === 'creator') {
      if (!phone) {
        return json({ error: 'Le numéro de téléphone est obligatoire pour les créateurs' }, { status: 400 });
      }
      if (!subscriptionType || !['monthly', 'annual'].includes(subscriptionType)) {
        return json({ error: 'Type d\'abonnement invalide' }, { status: 400 });
      }
    }
    
    // Créer l'utilisateur
    const userId = await createUser({
      email,
      password,
      firstName,
      lastName,
      role,
      phone
    });
    
    // Pour les créateurs, on ne crée pas de session automatiquement
    // car ils doivent d'abord payer leur abonnement
    if (role === 'creator') {
      return json({ 
        success: true, 
        userId,
        message: 'Compte créateur créé avec succès. Veuillez procéder au paiement de votre abonnement.',
        requiresPayment: true,
        subscriptionType
      });
    }
    
    // Pour les clients, créer une session et connecter automatiquement
    const sessionToken = generateSessionToken();
    const session = await createSession(sessionToken, userId);
    
    // Définition du cookie de session
    const requestEvent: SimplifiedRequestEvent = { 
      cookies,
      url: new URL(request.url)
    };
    setSessionTokenCookie(requestEvent, sessionToken, session.expiresAt);
    
    return json({ 
      success: true, 
      userId,
      user: {
        id: userId,
        email,
        role,
        firstName,
        lastName,
        isEmailVerified: false
      }
    });
    
  } catch (error) {
    console.error('Register error:', error);
    return json({ error: 'Erreur interne du serveur' }, { status: 500 });
  }
};
