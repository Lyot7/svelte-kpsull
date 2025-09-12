import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { processExpiredSubscriptions } from '$lib/utils/subscription-access';

// Endpoint pour traiter les abonnements expirés
// Peut être appelé par un cron job ou manuellement
export const POST: RequestHandler = async ({ request }) => {
  try {
    // Vérifier que la requête vient d'une source autorisée
    const authHeader = request.headers.get('authorization');
    const expectedToken = process.env.ADMIN_TOKEN || 'admin-secret-token';
    
    if (authHeader !== `Bearer ${expectedToken}`) {
      return json({ error: 'Non autorisé' }, { status: 401 });
    }

    console.log('Début du traitement des abonnements expirés...');
    await processExpiredSubscriptions();
    console.log('Traitement des abonnements expirés terminé');

    return json({ 
      success: true, 
      message: 'Abonnements expirés traités avec succès' 
    });

  } catch (error) {
    console.error('Erreur lors du traitement des abonnements expirés:', error);
    return json({ 
      error: 'Erreur lors du traitement des abonnements expirés' 
    }, { status: 500 });
  }
};
