import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const load = (async ({ locals }) => {
  // Vérifier si l'utilisateur est connecté
  if (!locals.user) {
    throw redirect(302, '/auth');
  }

  // Vérifier si c'est un client (pas un créateur)
  if (locals.user.role !== 'client') {
    throw redirect(302, '/creator/account');
  }

  return {
    user: {
      id: locals.user.id,
      firstName: locals.user.firstName,
      lastName: locals.user.lastName,
      email: locals.user.email,
      role: locals.user.role,
      isEmailVerified: locals.user.isEmailVerified,
      phone: 'phone' in locals.user ? (locals.user as { phone?: string }).phone || null : null,
      avatar: 'avatar' in locals.user ? (locals.user as { avatar?: string }).avatar || null : null,
      createdAt: 'createdAt' in locals.user ? (locals.user as { createdAt?: Date }).createdAt || new Date() : new Date(),
      updatedAt: 'updatedAt' in locals.user ? (locals.user as { updatedAt?: Date }).updatedAt || new Date() : new Date()
    }
  };
}) satisfies PageServerLoad;
