import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { user } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const load = (async ({ locals }) => {
  const session = locals.session;
  
  if (!session) {
    throw redirect(302, '/auth/login');
  }
  
  if (locals.user?.role !== 'creator') {
    throw redirect(302, '/');
  }
  
  // Récupérer les informations complètes de l'utilisateur
  const userProfile = await db.select({
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    role: user.role,
    isEmailVerified: user.isEmailVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  })
  .from(user)
  .where(eq(user.id, locals.user?.id || ''))
  .limit(1);
  
  if (userProfile.length === 0) {
    throw redirect(302, '/auth/login');
  }
  
  return {
    user: userProfile[0]
  };
}) satisfies PageServerLoad;
