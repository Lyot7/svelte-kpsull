/**
 * Utilitaires de contrôle d'accès basés sur les abonnements - KPSULL
 * Gère les restrictions pour les créateurs sans abonnement actif
 */

import { db } from '$lib/server/db';
import { subscription as subscriptionTable, product } from '$lib/server/db/schema';
import { eq, and, gte, lte } from 'drizzle-orm';

// Types pour les statuts d'abonnement
export type SubscriptionStatus = 'active' | 'expired' | 'cancelled' | 'none';

export interface CreatorAccess {
  canCreateProducts: boolean;
  canPublishProducts: boolean;
  subscriptionStatus: SubscriptionStatus;
  subscriptionEndDate?: Date;
  reason?: string;
}

/**
 * Vérifie si un créateur a un abonnement actif
 */
export async function checkCreatorSubscription(userId: string): Promise<CreatorAccess> {
  try {
    // Récupérer l'abonnement actuel du créateur
    const userSubscription = await db
      .select()
      .from(subscriptionTable)
      .where(eq(subscriptionTable.userId, userId))
      .orderBy(subscriptionTable.createdAt)
      .limit(1);

    if (userSubscription.length === 0) {
      return {
        canCreateProducts: false,
        canPublishProducts: false,
        subscriptionStatus: 'none',
        reason: 'Vous devez avoir un abonnement actif pour publier des produits sur la plateforme.'
      };
    }

    const subscription = userSubscription[0];
    const now = new Date();
    const endDate = new Date(subscription.endDate);
    
    // Vérifier si l'abonnement est expiré
    if (now > endDate) {
      return {
        canCreateProducts: false,
        canPublishProducts: false,
        subscriptionStatus: 'expired',
        subscriptionEndDate: subscription.endDate,
        reason: 'Votre abonnement a expiré. Renouvelez-le pour continuer à publier des produits.'
      };
    }
    
    // Vérifier si l'abonnement est actif (pas annulé ou inactif)
    if (!subscription.isActive) {
      return {
        canCreateProducts: false,
        canPublishProducts: false,
        subscriptionStatus: 'none',
        reason: 'Votre abonnement n\'est pas actif.'
      };
    }
    
    // L'abonnement est actif et valide
    return {
      canCreateProducts: true,
      canPublishProducts: true,
      subscriptionStatus: subscription.isCancelled ? 'cancelled' : 'active',
      subscriptionEndDate: subscription.endDate
    };

  } catch (error) {
    console.error('Erreur lors de la vérification de l\'abonnement:', error);
    return {
      canCreateProducts: false,
      canPublishProducts: false,
      subscriptionStatus: 'none',
      reason: 'Erreur lors de la vérification de votre abonnement.'
    };
  }
}

/**
 * Désactive automatiquement les produits d'un créateur dont l'abonnement a expiré
 */
export async function deactivateExpiredCreatorProducts(userId: string): Promise<number> {
  try {
    const result = await db
      .update(product)
      .set({ 
        isActive: false,
        updatedAt: new Date()
      })
      .where(
        and(
          eq(product.creatorId, userId),
          eq(product.isActive, true)
        )
      )
      .returning({ id: product.id });

    console.log(`Désactivé ${result.length} produits pour le créateur ${userId} (abonnement expiré)`);
    return result.length;

  } catch (error) {
    console.error('Erreur lors de la désactivation des produits:', error);
    return 0;
  }
}

/**
 * Vérifie et désactive les produits des créateurs avec abonnement expiré
 * Cette fonction peut être appelée périodiquement (cron job)
 */
export async function processExpiredSubscriptions(): Promise<void> {
  try {
    // Récupérer tous les créateurs avec des abonnements expirés
    const expiredSubscriptions = await db
      .select({
        userId: subscriptionTable.userId,
        endDate: subscriptionTable.endDate
      })
      .from(subscriptionTable)
      .where(
        and(
          eq(subscriptionTable.isActive, true),
          lte(subscriptionTable.endDate, new Date())
        )
      );

    console.log(`Traitement de ${expiredSubscriptions.length} abonnements expirés`);

    // Désactiver les produits pour chaque créateur
    for (const expiredSub of expiredSubscriptions) {
      await deactivateExpiredCreatorProducts(expiredSub.userId);
      
      // Marquer l'abonnement comme inactif
      await db
        .update(subscriptionTable)
        .set({ 
          isActive: false,
          updatedAt: new Date()
        })
        .where(eq(subscriptionTable.userId, expiredSub.userId));
    }

  } catch (error) {
    console.error('Erreur lors du traitement des abonnements expirés:', error);
  }
}

/**
 * Middleware pour vérifier l'accès créateur
 */
export function requireActiveSubscription(access: CreatorAccess): void {
  if (!access.canCreateProducts) {
    throw new Error(access.reason || 'Abonnement requis pour cette action');
  }
}

/**
 * Vérifie si un créateur peut modifier un produit spécifique
 */
export async function canCreatorModifyProduct(userId: string, productId: string): Promise<boolean> {
  try {
    const access = await checkCreatorSubscription(userId);
    
    if (!access.canCreateProducts) {
      return false;
    }

    // Vérifier que le produit appartient au créateur
    const productResult = await db
      .select({ creatorId: product.creatorId })
      .from(product)
      .where(eq(product.id, productId))
      .limit(1);

    return productResult.length > 0 && productResult[0].creatorId === userId;

  } catch (error) {
    console.error('Erreur lors de la vérification des permissions:', error);
    return false;
  }
}
