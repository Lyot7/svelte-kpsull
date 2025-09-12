#!/usr/bin/env node

/**
 * Script de test pour les webhooks Stripe
 * Simule les événements Stripe pour tester l'annulation d'abonnements
 */

import fetch from 'node-fetch';

const WEBHOOK_URL = 'http://localhost:5173/api/webhooks/stripe';
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_test';

// Simuler un événement customer.subscription.updated
async function testSubscriptionUpdated() {
  const event = {
    id: 'evt_test_subscription_updated',
    object: 'event',
    type: 'customer.subscription.updated',
    data: {
      object: {
        id: 'sub_test_123',
        status: 'active',
        cancel_at_period_end: true,
        current_period_end: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60), // 30 jours
        customer: 'cus_test_123'
      }
    }
  };

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Stripe-Signature': 't=1234567890,v1=test_signature'
      },
      body: JSON.stringify(event)
    });

    console.log('Test subscription.updated:', response.status, await response.text());
  } catch (error) {
    console.error('Erreur test subscription.updated:', error.message);
  }
}

// Simuler un événement customer.subscription.deleted
async function testSubscriptionDeleted() {
  const event = {
    id: 'evt_test_subscription_deleted',
    object: 'event',
    type: 'customer.subscription.deleted',
    data: {
      object: {
        id: 'sub_test_456',
        status: 'canceled',
        customer: 'cus_test_456'
      }
    }
  };

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Stripe-Signature': 't=1234567890,v1=test_signature'
      },
      body: JSON.stringify(event)
    });

    console.log('Test subscription.deleted:', response.status, await response.text());
  } catch (error) {
    console.error('Erreur test subscription.deleted:', error.message);
  }
}

async function runTests() {
  console.log('🧪 Test des webhooks Stripe...\n');
  
  await testSubscriptionUpdated();
  await testSubscriptionDeleted();
  
  console.log('\n✅ Tests terminés');
}

runTests().catch(console.error);
