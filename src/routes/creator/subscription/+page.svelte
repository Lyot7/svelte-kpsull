<script lang="ts">
  import { onMount } from 'svelte';
  import Button from '../../../ui/components/Button.svelte';
  import { invalidateAll } from '$app/navigation';
  import { SUBSCRIPTION_PRICES, formatPrice } from '$lib/utils/domain';
  
  // Données du serveur
  export let data;
  
  // État de la page
  let subscription = data.subscription;
  let loading = false;
  let error: string | null = null;
  let successMessage: string | null = null;
  let showCancelModal = false;
  
  // Fonction pour formater les dates
  function formatDate(date: Date | string) {
    const d = new Date(date);
    return d.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
  
  // Fonction pour formater le type d'abonnement
  function formatSubscriptionType(type: string) {
    return type === 'monthly' ? 'Mensuel' : 'Annuel';
  }
  
  // Fonction pour calculer les jours restants
  function getDaysRemaining(endDate: Date | string) {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }
  
  // Fonction pour annuler l'abonnement
  async function cancelSubscription() {
    loading = true;
    error = null;
    
    try {
      const response = await fetch('/api/creator/subscription/cancel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      const result = await response.json();
      
      if (response.ok) {
        successMessage = 'Votre abonnement a été annulé. Il restera actif jusqu\'à la fin de la période de facturation.';
        await invalidateAll();
        subscription = result.subscription;
        showCancelModal = false;
      } else {
        error = result.error || 'Erreur lors de l\'annulation de l\'abonnement';
      }
    } catch (err) {
      error = 'Erreur de connexion au serveur';
    } finally {
      loading = false;
    }
  }
  
  // Fonction pour réactiver l'abonnement
  async function reactivateSubscription() {
    loading = true;
    error = null;
    
    try {
      const response = await fetch('/api/creator/subscription/reactivate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      const result = await response.json();
      
      if (response.ok) {
        successMessage = 'Votre abonnement a été réactivé avec succès !';
        await invalidateAll();
        subscription = result.subscription;
      } else {
        error = result.error || 'Erreur lors de la réactivation de l\'abonnement';
      }
    } catch (err) {
      error = 'Erreur de connexion au serveur';
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head>
  <title>Mon abonnement | KPSULL</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 py-8">
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
    
    <!-- En-tête -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Mon abonnement</h1>
      <p class="mt-2 text-gray-600">Gérez votre abonnement KPSULL</p>
    </div>
    
    <!-- Messages -->
    {#if error}
      <div class="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4">
        <div class="flex">
          <span class="text-red-500 mr-2">⚠️</span>
          <p class="text-sm text-red-800">{error}</p>
        </div>
      </div>
    {/if}
    
    {#if successMessage}
      <div class="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4">
        <div class="flex">
          <span class="text-green-500 mr-2">✅</span>
          <p class="text-sm text-green-800">{successMessage}</p>
        </div>
      </div>
    {/if}
    
    {#if subscription}
      <!-- Informations de l'abonnement -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        
        <!-- En-tête de l'abonnement -->
        <div class="bg-gradient-to-r from-[#ea580c] to-orange-600 px-6 py-8">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-2xl font-bold text-white">
                Abonnement {formatSubscriptionType(subscription.type)}
              </h2>
              <p class="text-orange-100 mt-1">
                {subscription.type === 'monthly' ? `${formatPrice(SUBSCRIPTION_PRICES.monthly)} par mois` : `${formatPrice(SUBSCRIPTION_PRICES.annual)} par an`}
              </p>
            </div>
            <div class="text-right">
              <div class="text-3xl font-bold text-white">
                {subscription.type === 'monthly' ? formatPrice(SUBSCRIPTION_PRICES.monthly) : formatPrice(SUBSCRIPTION_PRICES.annual)}
              </div>
              <div class="text-orange-100 text-sm">
                {subscription.type === 'monthly' ? 'par mois' : 'par an'}
              </div>
            </div>
          </div>
        </div>
        
        <!-- Détails de l'abonnement -->
        <div class="p-6 space-y-6">
          
          <!-- Statut -->
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-lg font-semibold text-gray-900">Statut</h3>
              <p class="text-gray-600">
                {#if subscription.isActive && !subscription.isCancelled}
                  <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                    ✅ Actif
                  </span>
                {:else if subscription.isCancelled}
                  <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                    ⚠️ Annulé (actif jusqu'au {formatDate(subscription.endDate)})
                  </span>
                {:else}
                  <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                    ❌ Expiré
                  </span>
                {/if}
              </p>
            </div>
          </div>
          
          <!-- Dates importantes -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 class="text-lg font-semibold text-gray-900 mb-2">Date de début</h3>
              <p class="text-gray-600">{formatDate(subscription.startDate)}</p>
            </div>
            
            <div>
              <h3 class="text-lg font-semibold text-gray-900 mb-2">Date d'expiration</h3>
              <p class="text-gray-600">{formatDate(subscription.endDate)}</p>
              {#if subscription.isActive && !subscription.isCancelled}
                <p class="text-sm text-gray-500 mt-1">
                  {getDaysRemaining(subscription.endDate)} jours restants
                </p>
              {/if}
            </div>
          </div>
          
          <!-- Prochaine facturation -->
          {#if subscription.isActive && !subscription.isCancelled}
            <div>
              <h3 class="text-lg font-semibold text-gray-900 mb-2">Prochaine facturation</h3>
              <p class="text-gray-600">
                {subscription.type === 'monthly' 
                  ? `Le ${formatDate(subscription.endDate)} - ${formatPrice(SUBSCRIPTION_PRICES.monthly)}`
                  : `Le ${formatDate(subscription.endDate)} - ${formatPrice(SUBSCRIPTION_PRICES.annual)}`
                }
              </p>
            </div>
          {/if}

          <!-- Statut Stripe -->
          {#if subscription.stripeSubscriptionId}
            <div>
              <h3 class="text-lg font-semibold text-gray-900 mb-2">Statut Stripe</h3>
              <div class="flex items-center space-x-2">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  ID: {subscription.stripeSubscriptionId.slice(-8)}
                </span>
                {#if subscription.isCancelled}
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    Annulé à la fin de la période
                  </span>
                {/if}
              </div>
            </div>
          {/if}
          
          <!-- Actions -->
          <div class="border-t border-gray-200 pt-6">
            <div class="flex flex-col sm:flex-row gap-4">
              
              {#if subscription.isActive && !subscription.isCancelled}
                <!-- Annuler l'abonnement -->
                <Button
                  variant="danger"
                  on:click={() => showCancelModal = true}
                  disabled={loading}
                >
                  Annuler l'abonnement
                </Button>
              {:else if subscription.isCancelled}
                <!-- Réactiver l'abonnement -->
                <Button
                  variant="primary"
                  on:click={reactivateSubscription}
                  {loading}
                >
                  {loading ? 'Réactivation...' : 'Réactiver l\'abonnement'}
                </Button>
              {:else}
                <!-- Renouveler l'abonnement -->
                <Button
                  variant="primary"
                  on:click={() => window.location.href = '/creator/subscription/checkout'}
                >
                  Renouveler l'abonnement
                </Button>
              {/if}
              
              <!-- Gérer le paiement -->
              <Button
                variant="ghost"
                on:click={() => window.open('https://billing.stripe.com/p/login/test_123', '_blank')}
              >
                Gérer le paiement
              </Button>
            </div>
          </div>
        </div>
      </div>
      
    {:else}
      <!-- Pas d'abonnement -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
        <div class="max-w-md mx-auto">
          <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          
          <h3 class="text-xl font-semibold text-gray-900 mb-2">Aucun abonnement actif</h3>
          <p class="text-gray-600 mb-6">
            Vous n'avez pas d'abonnement actif. Souscrivez à un abonnement pour commencer à vendre sur KPSULL.
          </p>
          
          <Button
            variant="primary"
            size="lg"
            on:click={() => window.location.href = '/creator/subscription/checkout'}
          >
            Souscrire à un abonnement
          </Button>
        </div>
      </div>
    {/if}
  </div>
</div>

<!-- Modal de confirmation d'annulation -->
{#if showCancelModal}
  <div class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
    <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-2xl bg-white">
      <div class="mt-3">
        <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100">
          <svg class="h-6 w-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
          </svg>
        </div>
        
        <div class="mt-4 text-center">
          <h3 class="text-lg font-medium text-gray-900">Annuler l'abonnement</h3>
          <div class="mt-2">
            <p class="text-sm text-gray-500">
              Êtes-vous sûr de vouloir annuler votre abonnement ? 
              Il restera actif jusqu'au {subscription ? formatDate(subscription.endDate) : ''} 
              et vous pourrez continuer à vendre jusqu'à cette date.
            </p>
          </div>
        </div>
        
        <div class="mt-6 flex space-x-3">
          <Button
            variant="ghost"
            on:click={() => showCancelModal = false}
            className="flex-1"
          >
            Annuler
          </Button>
          <Button
            variant="danger"
            on:click={cancelSubscription}
            {loading}
            className="flex-1"
          >
            {loading ? 'Annulation...' : 'Confirmer l\'annulation'}
          </Button>
        </div>
      </div>
    </div>
  </div>
{/if}