import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { user, passwordResetTokens } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'crypto';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
  try {
    const { email } = await request.json();
    
    if (!email) {
      return json({ error: 'Email requis' }, { status: 400 });
    }
    
    // Vérifier si l'utilisateur existe
    const userResult = await db.select()
      .from(user)
      .where(eq(user.email, email.toLowerCase()))
      .limit(1);
    
    // Pour des raisons de sécurité, nous ne révélons pas si l'email existe ou non
    // Nous retournons toujours un succès, même si l'email n'existe pas
    if (userResult.length === 0) {
      return json({ success: true });
    }
    
    const userData = userResult[0];
    
    // Générer un token de réinitialisation
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // Token valide pendant 1 heure
    
    // Supprimer les anciens tokens pour cet utilisateur
    await db.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, userData.id));
    
    // Créer un nouveau token
    await db.insert(passwordResetTokens).values({
      userId: userData.id,
      token,
      expiresAt
    });
    
    // TODO: Envoyer un email avec le lien de réinitialisation
    // Pour l'instant, nous simulons juste l'envoi d'email
    console.log(`Reset link: /auth/reset-password?token=${token}`);
    
    return json({ success: true });
    
  } catch (error) {
    console.error('Forgot password error:', error);
    return json({ error: 'Erreur interne du serveur' }, { status: 500 });
  }
};
