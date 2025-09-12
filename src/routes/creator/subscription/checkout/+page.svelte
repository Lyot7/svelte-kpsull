<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import Button from '../../../../ui/components/Button.svelte';
  import { getStripe, defaultStripeOptions } from '$lib/client/stripe';
  import { env } from '$env/dynamic/public';

  export let data;

  let stripe: any = null;
  let isLoading = false;
  let errorMessage = '';

  onMount(async () => {
    try {
      stripe = await getStripe();
      if (!stripe) {
        throw new Error('Stripe non initialisé');
      }
    } catch (err) {
      console.error('Erreur initialisation Stripe:', err);
      errorMessage = 'Erreur d\'initialisation du système de paiement';
    }
  });

  async function createSubscription() {
    if (!stripe) {
      errorMessage = 'Stripe non initialisé';
      return;
    }

    isLoading = true;
    errorMessage = '';

    try {
      const response = await fetch('/api/subscriptions/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan: data.plan,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la création de la session de paiement');
      }

      const { sessionId } = await response.json();

      // Rediriger vers Stripe Checkout
      const { error } = await stripe.redirectToCheckout({
        sessionId: sessionId,
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (err) {
      console.error('Erreur création abonnement:', err);
      errorMessage = err instanceof Error ? err.message : 'Erreur lors de la création de l\'abonnement';
    } finally {
      isLoading = false;
    }
  }

  function goBack() {
    goto('/creator/subscription');
  }
</script>

<svelte:head>
  <title>Paiement abonnement {data.plan === 'monthly' ? 'mensuel' : 'annuel'} | KPSULL</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 py-12">
  <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
    <!-- Header -->
    <div class="text-center mb-8">
      <h1 class="text-3xl font-bold text-gray-900">
        Finaliser votre abonnement
      </h1>
      <p class="mt-2 text-gray-600">
        Accédez à toutes les fonctionnalités créateur de KPSULL
      </p>
    </div>

    <!-- Plan Details -->
    <div class="bg-white rounded-2xl shadow-lg p-8 mb-8">
      <div class="text-center">
        <h2 class="text-2xl font-bold text-gray-900 mb-4">
          Plan {data.plan === 'monthly' ? 'Mensuel' : 'Annuel'}
        </h2>
        
        <div class="mb-6">
          <span class="text-4xl font-bold text-[#ea580c]">
            {data.prices[data.plan as keyof typeof data.prices]}€
          </span>
          <span class="text-gray-600 ml-2">
            /{data.plan === 'monthly' ? 'mois' : 'an'}
          </span>
        </div>

        {#if data.plan === 'yearly'}
          <div class="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <p class="text-green-800 font-medium">
              💰 Économisez 20% avec l'abonnement annuel !
            </p>
            <p class="text-green-600 text-sm mt-1">
              Soit {(data.prices.monthly * 12 - data.prices.yearly).toFixed(2)}€ d'économie par an
            </p>
          </div>
        {/if}
      </div>

      <!-- Features -->
      <div class="border-t pt-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Fonctionnalités incluses :</h3>
        <ul class="space-y-3">
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
            </svg>
            <span class="text-gray-700">Création et gestion illimitée de produits</span>
          </li>
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
            </svg>
            <span class="text-gray-700">Tableau de bord avancé avec statistiques</span>
          </li>
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
            </svg>
            <span class="text-gray-700">Gestion des commandes et expéditions</span>
          </li>
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
            </svg>
            <span class="text-gray-700">Support client prioritaire</span>
          </li>
          <li class="flex items-center">
            <svg class="w-5 h-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
            </svg>
            <span class="text-gray-700">Accès aux outils de marketing avancés</span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Payment Section -->
    <div class="bg-white rounded-2xl shadow-lg p-8">
      <h3 class="text-lg font-semibold text-gray-900 mb-6">Informations de paiement</h3>
      
      {#if errorMessage}
        <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p class="text-red-800">{errorMessage}</p>
        </div>
      {/if}

      <div class="space-y-6">
        <!-- User Info -->
        <div class="bg-gray-50 rounded-lg p-4">
          <h4 class="font-medium text-gray-900 mb-2">Abonnement pour :</h4>
          <p class="text-gray-700">{data.creator.firstName} {data.creator.lastName}</p>
          <p class="text-gray-600 text-sm">{data.creator.email}</p>
        </div>

        <!-- Payment Method -->
        <div class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <svg class="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
          </svg>
          <p class="text-gray-600 mb-4">
            Paiement sécurisé par Stripe
          </p>
          <p class="text-sm text-gray-500">
            Vous serez redirigé vers Stripe Checkout pour finaliser votre paiement
          </p>
        </div>

        <!-- Total -->
        <div class="border-t pt-6">
          <div class="flex justify-between items-center text-lg font-semibold">
            <span>Total :</span>
            <span class="text-[#ea580c]">{data.prices[data.plan as keyof typeof data.prices]}€</span>
          </div>
          <p class="text-sm text-gray-500 mt-1">
            Facturé {data.plan === 'monthly' ? 'mensuellement' : 'annuellement'}
          </p>
        </div>

        <!-- Actions -->
        <div class="flex space-x-4">
          <Button
            variant="ghost"
            size="lg"
            on:click={goBack}
            disabled={isLoading}
            className="flex-1"
          >
            Retour
          </Button>
          <Button
            variant="primary"
            size="lg"
            on:click={createSubscription}
            disabled={isLoading || !stripe}
            className="flex-1"
          >
            {#if isLoading}
              Traitement...
            {:else}
              Payer maintenant
            {/if}
          </Button>
        </div>
      </div>
    </div>

    <!-- Security Notice -->
    <div class="mt-8 text-center">
      <p class="text-sm text-gray-500">
        🔒 Paiement 100% sécurisé par Stripe • Annulation possible à tout moment
      </p>
    </div>
  </div>
</div>
