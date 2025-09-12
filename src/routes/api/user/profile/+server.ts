import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { user } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

// GET /api/user/profile - Récupérer le profil de l'utilisateur connecté
export const GET: RequestHandler = async ({ locals }) => {
  const session = locals.session;
  
  if (!session || !locals.user) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    const userProfile = await db.select({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      avatar: user.avatar,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    })
    .from(user)
    .where(eq(user.id, locals.user.id))
    .limit(1);
    
    if (userProfile.length === 0) {
      return json({ error: 'Utilisateur non trouvé' }, { status: 404 });
    }
    
    return json(userProfile[0]);
  } catch (error) {
    console.error('Erreur lors de la récupération du profil:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};

// PATCH /api/user/profile - Mettre à jour le profil de l'utilisateur connecté
export const PATCH: RequestHandler = async ({ request, locals }) => {
  const session = locals.session;
  
  if (!session || !locals.user) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    const updateData = await request.json();
    
    // Vérifier les champs autorisés
    const allowedFields = ['firstName', 'lastName', 'phone', 'avatar'];
    const filteredData: Record<string, any> = {};
    
    Object.keys(updateData).forEach(key => {
      if (allowedFields.includes(key)) {
        filteredData[key] = updateData[key];
      }
    });
    
    // Ajouter la date de mise à jour
    filteredData.updatedAt = new Date();
    
    // Mettre à jour le profil
    const [updatedProfile] = await db.update(user)
      .set(filteredData)
      .where(eq(user.id, locals.user.id))
      .returning({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        avatar: user.avatar,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      });
    
    return json(updatedProfile);
  } catch (error) {
    console.error('Erreur lors de la mise à jour du profil:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
