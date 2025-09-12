import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { subscription } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { SUBSCRIPTION_PRICES } from '$lib/utils/domain';
// GET /api/subscriptions - Récupérer l'abonnement de l'utilisateur connecté
export const GET: RequestHandler = async ({ locals }) => {
  const session = locals.session;
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    // Vérifier que l'utilisateur est un créateur
    if (locals.user?.role !== 'creator') {
      return json({ error: 'Seuls les créateurs peuvent avoir des abonnements' }, { status: 403 });
    }
    
    // Récupérer l'abonnement actuel
    const userSubscription = await db.select()
      .from(subscription)
      .where(eq(subscription.userId, locals.user?.id || ''))
      .orderBy(subscription.createdAt)
      .limit(1);
    
    if (userSubscription.length === 0) {
      return json(null);
    }
    
    return json(userSubscription[0]);
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'abonnement:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};

// POST /api/subscriptions - Créer un nouvel abonnement
export const POST: RequestHandler = async ({ request, locals }) => {
  const session = locals.session;
  
  if (!session) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  try {
    // Vérifier que l'utilisateur est un créateur
    if (locals.user?.role !== 'creator') {
      return json({ error: 'Seuls les créateurs peuvent avoir des abonnements' }, { status: 403 });
    }
    
    const subscriptionData = await request.json();
    
    // Validation des données
    if (!subscriptionData.type || !['monthly', 'annual'].includes(subscriptionData.type)) {
      return json({ error: 'Type d\'abonnement invalide' }, { status: 400 });
    }
    
    // Vérifier si l'utilisateur a déjà un abonnement actif
    const existingSubscription = await db.select()
      .from(subscription)
      .where(eq(subscription.userId, locals.user?.id || ''))
      .limit(1);
    
    if (existingSubscription.length > 0) {
      return json({ error: 'Vous avez déjà un abonnement actif' }, { status: 400 });
    }
    
    // Déterminer le prix en fonction du type
    const price = SUBSCRIPTION_PRICES[subscriptionData.type as keyof typeof SUBSCRIPTION_PRICES];
    
    // Calculer les dates
    const startDate = new Date();
    const endDate = new Date();
    if (subscriptionData.type === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }
    
    // Créer l'abonnement
    const [newSubscription] = await db.insert(subscription).values({
      userId: locals.user?.id || '',
      type: subscriptionData.type,
      status: 'active',
      isActive: true,
      isCancelled: false,
      startDate,
      endDate,
      price: price.toString(),
      stripeSubscriptionId: subscriptionData.stripeSubscriptionId,
      createdAt: new Date()
    }).returning();
    
    return json(newSubscription, { status: 201 });
  } catch (error) {
    console.error('Erreur lors de la création de l\'abonnement:', error);
    return json({ error: 'Erreur serveur' }, { status: 500 });
  }
};
