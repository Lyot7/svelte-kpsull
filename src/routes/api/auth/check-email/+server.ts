import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { user } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
  try {
    const email = url.searchParams.get('email');
    
    if (!email) {
      return json({ error: 'Email requis' }, { status: 400 });
    }
    
    // Vérifier si l'email existe dans la base de données
    const existingUser = await db.select()
      .from(user)
      .where(eq(user.email, email.toLowerCase()))
      .limit(1);
    
    // Ne pas révéler si l'email existe ou non pour des raisons de sécurité
    // dans une réponse publique, mais nous en avons besoin pour personnaliser
    // les messages d'erreur côté client
    return json({ 
      exists: existingUser.length > 0
    });
    
  } catch (error) {
    console.error('Check email error:', error);
    return json({ error: 'Erreur interne du serveur' }, { status: 500 });
  }
};
