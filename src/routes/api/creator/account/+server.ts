import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { user } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

// PUT - Mettre à jour le profil du créateur
export const PUT: RequestHandler = async ({ request, locals }) => {
  const session = locals.session;

  if (!session || !locals.user) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }

  if (locals.user.role !== 'creator') {
    return json({ error: 'Accès refusé' }, { status: 403 });
  }

  try {
    const data = await request.json();

    // Validation des données
    const { firstName, lastName, phone, avatar } = data;

    if (!firstName || !lastName) {
      return json({ error: 'Le prénom et le nom sont obligatoires' }, { status: 400 });
    }

    // Mettre à jour le profil
    const [updatedUser] = await db
      .update(user)
      .set({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone?.trim() || null,
        avatar: avatar || null,
        updatedAt: new Date()
      })
      .where(eq(user.id, locals.user.id))
      .returning({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        role: user.role,
        isEmailVerified: user.isEmailVerified
      });

    return json({
      message: 'Profil mis à jour avec succès',
      user: updatedUser
    });

  } catch (err) {
    console.error('Erreur lors de la mise à jour du profil:', err);
    return json({ error: 'Erreur serveur lors de la mise à jour du profil' }, { status: 500 });
  }
};
