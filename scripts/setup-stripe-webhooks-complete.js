#!/usr/bin/env node

/**
 * Script pour configurer les webhooks Stripe complets
 * Inclut tous les événements nécessaires pour la gestion des abonnements
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const WEBHOOK_EVENTS = [
  'checkout.session.completed',
  'customer.subscription.created',
  'customer.subscription.updated', 
  'customer.subscription.deleted',
  'invoice.payment_succeeded',
  'invoice.payment_failed',
  'customer.subscription.trial_will_end'
];

const WEBHOOK_URL = 'http://localhost:5173/api/webhooks/stripe';

function runCommand(command) {
  try {
    console.log(`Running: ${command}`);
    const output = execSync(command, { encoding: 'utf8' });
    console.log(output);
    return output;
  } catch (error) {
    console.error(`Error running command: ${command}`);
    console.error(error.message);
    throw error;
  }
}

function setupWebhook() {
  console.log('🔧 Configuration des webhooks Stripe...\n');
  
  // Vérifier que Stripe CLI est installé
  try {
    runCommand('stripe --version');
  } catch (error) {
    console.error('❌ Stripe CLI n\'est pas installé. Installez-le d\'abord:');
    console.error('   brew install stripe/stripe-cli/stripe');
    console.error('   ou visitez: https://stripe.com/docs/stripe-cli');
    process.exit(1);
  }

  // Vérifier la connexion Stripe
  try {
    runCommand('stripe config --list');
  } catch (error) {
    console.error('❌ Stripe CLI n\'est pas configuré. Connectez-vous d\'abord:');
    console.error('   stripe login');
    process.exit(1);
  }

  // Créer le webhook
  const eventsString = WEBHOOK_EVENTS.join(' ');
  const command = `stripe listen --forward-to ${WEBHOOK_URL} --events ${eventsString}`;
  
  console.log('📡 Démarrage du webhook Stripe...');
  console.log(`URL: ${WEBHOOK_URL}`);
  console.log(`Événements: ${eventsString}`);
  console.log('\n⚠️  Gardez ce terminal ouvert pour que les webhooks fonctionnent');
  console.log('💡 Dans un autre terminal, testez avec: node scripts/test-stripe-webhooks.js\n');
  
  // Démarrer le webhook
  runCommand(command);
}

function createEnvExample() {
  const envExample = `# Base de données PostgreSQL
DATABASE_URL="postgresql://root:mysecretpassword@localhost:5432/local"

# Configuration Stripe (obligatoire)
STRIPE_SECRET_KEY="sk_test_..." # Clé secrète Stripe (commence par sk_test_ ou sk_live_)
STRIPE_WEBHOOK_SECRET="whsec_..." # Secret webhook Stripe (commence par whsec_)
PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..." # Clé publique Stripe (commence par pk_test_ ou pk_live_)

# Configuration de sécurité
SESSION_SECRET="your-super-secret-key-here-change-in-production"

# Configuration admin (optionnel)
ADMIN_TOKEN="admin-secret-token" # Token pour les tâches admin

# Note: Les prix d'abonnement sont gérés automatiquement (100€/1000€)
# Les produits et prix Stripe sont créés dynamiquement si non définis
`;

  fs.writeFileSync('.env.example', envExample);
  console.log('✅ Fichier .env.example mis à jour');
}

function main() {
  console.log('🚀 Configuration complète des webhooks Stripe pour KPSULL\n');
  
  createEnvExample();
  setupWebhook();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { setupWebhook, WEBHOOK_EVENTS };
