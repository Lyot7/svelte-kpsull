import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { user } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { auth } from '$lib/server/auth';
import { Argon2id } from 'oslo/password';

// POST /api/user/password - Mettre à jour le mot de passe de l'utilisateur connecté
export const POST: RequestHandler = async ({ request, locals }) => {
  const session = await locals.auth.validate();
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    const { currentPassword, newPassword } = await request.json();
    
    // Vérifier que les deux mots de passe sont fournis
    if (!currentPassword || !newPassword) {
      return json({ 
        error: 'Le mot de passe actuel et le nouveau mot de passe sont requis' 
      }, { status: 400 });
    }
    
    // Vérifier que le nouveau mot de passe est suffisamment long
    if (newPassword.length < 8) {
      return json({ 
        error: 'Le nouveau mot de passe doit contenir au moins 8 caractères' 
      }, { status: 400 });
    }
    
    // Récupérer l'utilisateur avec son mot de passe hashé
    const userWithPassword = await db.select({
      id: user.id,
      hashedPassword: user.hashedPassword
    })
    .from(user)
    .where(eq(user.id, session.user.userId))
    .limit(1);
    
    if (userWithPassword.length === 0) {
      return json({ error: 'Utilisateur non trouvé' }, { status: 404 });
    }
    
    // Vérifier le mot de passe actuel
    const isPasswordValid = await new Argon2id().verify(
      userWithPassword[0].hashedPassword, 
      currentPassword
    );
    
    if (!isPasswordValid) {
      return json({ error: 'Mot de passe actuel incorrect' }, { status: 400 });
    }
    
    // Hasher le nouveau mot de passe
    const hashedPassword = await new Argon2id().hash(newPassword);
    
    // Mettre à jour le mot de passe
    await db.update(user)
      .set({ 
        hashedPassword,
        updatedAt: new Date()
      })
      .where(eq(user.id, session.user.userId));
    
    return json({ success: true });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du mot de passe:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
