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

  // Retourner des données minimales pour l'instant
  return {
    user: locals.user ? {
      id: locals.user.id,
      firstName: locals.user.firstName,
      lastName: locals.user.lastName,
      email: locals.user.email,
      role: locals.user.role,
      isEmailVerified: locals.user.isEmailVerified
    } : null,
    orders: [],
    pagination: {
      page: 1,
      limit: 10
    },
    filters: {
      status: undefined
    },
    stats: {
      productsCount: 0,
      ordersCount: 0
    },
    subscriptionAccess: {
      canCreateProducts: true,
      canPublishProducts: true,
      subscriptionStatus: 'active' as const,
      subscriptionEndDate: new Date(),
      reason: null
    }
  };
}) satisfies PageServerLoad;