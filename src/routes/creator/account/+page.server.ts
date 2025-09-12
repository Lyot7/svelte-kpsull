import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load = (async ({ locals }) => {
  const session = locals.session;

  if (!session) {
    throw redirect(302, '/auth/login');
  }

  if (locals.user?.role !== 'creator') {
    throw redirect(302, '/');
  }

  return {
    user: {
      id: locals.user.id,
      firstName: locals.user.firstName,
      lastName: locals.user.lastName,
      email: locals.user.email,
      phone: locals.user.phone,
      avatar: locals.user.avatar,
      role: locals.user.role,
      isEmailVerified: locals.user.isEmailVerified
    }
  };
}) satisfies PageServerLoad;