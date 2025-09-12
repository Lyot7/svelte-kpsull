#!/usr/bin/env node

/**
 * Script pour traiter les abonnements expirés
 * Peut être exécuté via cron job
 */

import { config } from 'dotenv';
import { processExpiredSubscriptions } from '../src/lib/utils/subscription-access.js';

// Charger les variables d'environnement
config();

async function main() {
  try {
    console.log('🔄 Début du traitement des abonnements expirés...');
    await processExpiredSubscriptions();
    console.log('✅ Traitement terminé avec succès');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors du traitement:', error);
    process.exit(1);
  }
}

main();
