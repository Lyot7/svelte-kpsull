#!/usr/bin/env node

/**
 * Script pour créer les produits et prix Stripe
 */

const { execSync } = require('child_process');

console.log('🛍️  Création des produits Stripe...\n');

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
  // Créer le produit KPSULL
  console.log('📦 Création du produit KPSULL...');
  const productResult = execSync('stripe products create --name "KPSULL Creator Subscription" --description "Abonnement créateur pour la plateforme KPSULL"', { encoding: 'utf8' });
  const product = JSON.parse(productResult);
  console.log(`✅ Produit créé: ${product.id}`);
  
  // Créer le prix mensuel
  console.log('💰 Création du prix mensuel (100€)...');
  const monthlyPriceResult = execSync(`stripe prices create --product ${product.id} --unit-amount 10000 --currency eur --recurring interval=month --nickname "KPSULL Monthly"`, { encoding: 'utf8' });
  const monthlyPrice = JSON.parse(monthlyPriceResult);
  console.log(`✅ Prix mensuel créé: ${monthlyPrice.id}`);
  
  // Créer le prix annuel
  console.log('💰 Création du prix annuel (1000€)...');
  const annualPriceResult = execSync(`stripe prices create --product ${product.id} --unit-amount 100000 --currency eur --recurring interval=year --nickname "KPSULL Annual"`, { encoding: 'utf8' });
  const annualPrice = JSON.parse(annualPriceResult);
  console.log(`✅ Prix annuel créé: ${annualPrice.id}`);
  
  console.log('\n🎉 Configuration terminée !');
  console.log('\n📋 Ajoutez ces variables à votre fichier .env:');
  console.log(`STRIPE_PRODUCT_ID=${product.id}`);
  console.log(`STRIPE_MONTHLY_PRICE_ID=${monthlyPrice.id}`);
  console.log(`STRIPE_ANNUAL_PRICE_ID=${annualPrice.id}`);
  
} catch (error) {
  console.error('❌ Erreur lors de la création des produits:', error.message);
  process.exit(1);
}
