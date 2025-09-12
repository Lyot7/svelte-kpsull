#!/usr/bin/env node

/**
 * Script pour configurer les webhooks Stripe en local
 * Utilise Stripe CLI pour créer un tunnel vers le webhook local
 */

const { execSync } = require('child_process');
const path = require('path');

console.log('🔧 Configuration des webhooks Stripe...\n');

try {
  // Vérifier si Stripe CLI est installé
  execSync('stripe --version', { stdio: 'pipe' });
  console.log('✅ Stripe CLI détecté');
} catch (error) {
  console.error('❌ Stripe CLI n\'est pas installé');
  console.log('📥 Installez-le avec: brew install stripe/stripe-cli/stripe');
  process.exit(1);
}

try {
  // Se connecter à Stripe
  console.log('🔐 Connexion à Stripe...');
  execSync('stripe login', { stdio: 'inherit' });
  
  // Créer un tunnel vers le webhook local
  console.log('🌐 Création du tunnel webhook...');
  const webhookUrl = 'http://localhost:5173/api/webhooks/stripe';
  
  console.log(`📡 Tunnel créé vers: ${webhookUrl}`);
  console.log('🔔 Événements écoutés: checkout.session.completed, customer.subscription.updated, customer.subscription.deleted, invoice.payment_failed');
  
  // Lancer le tunnel
  execSync(`stripe listen --forward-to ${webhookUrl}`, { stdio: 'inherit' });
  
} catch (error) {
  console.error('❌ Erreur lors de la configuration:', error.message);
  process.exit(1);
}
