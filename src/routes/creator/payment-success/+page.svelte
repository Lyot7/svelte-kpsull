<script lang="ts">
  import { onMount } from 'svelte';
  import Button from '../../../ui/components/Button.svelte';
  import { goto } from '$app/navigation';
  
  let loading = true;
  let error = '';
  let success = false;
  let sessionId = '';
  
  onMount(async () => {
    try {
      // Récupérer l'ID de session depuis l'URL
      const urlParams = new URLSearchParams(window.location.search);
      sessionId = urlParams.get('session_id') || '';
      
      if (!sessionId) {
        error = 'Session de paiement introuvable';
        loading = false;
        return;
      }
      
      // Vérifier le statut de la session Stripe
      const response = await fetch(`/api/creator/subscription/verify-payment?session_id=${sessionId}`);
      const result = await response.json();
      
      if (response.ok && result.success) {
        success = true;
        // Rediriger vers le dashboard après 3 secondes
        setTimeout(() => {
          goto('/creator/dashboard');
        }, 3000);
      } else {
        error = result.error || 'Erreur lors de la vérification du paiement';
      }
    } catch (err) {
      error = 'Erreur de connexion au serveur';
    } finally {
      loading = false;
    }
  });
</script>

<svelte:head>
  <title>Paiement réussi | KPSULL</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
  <div class="sm:mx-auto sm:w-full sm:max-w-md">
    
    {#if loading}
      <!-- Chargement -->
      <div class="text-center">
        <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-gray-400 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
        </div>
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Vérification du paiement...</h2>
        <p class="text-gray-600">Veuillez patienter pendant que nous confirmons votre paiement.</p>
      </div>
      
    {:else if success}
      <!-- Succès -->
      <div class="text-center">
      <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
        </svg>
      </div>
      
      <h2 class="text-2xl font-bold text-gray-900 mb-2">Paiement réussi !</h2>
      <p class="text-gray-600 mb-6">
        Votre abonnement a été activé avec succès. Vous pouvez maintenant commencer à vendre sur KPSULL.
      </p>
      
      <div class="bg-green-50 border border-green-200 rounded-2xl p-4 mb-6">
        <div class="flex items-center">
          <svg class="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
          </svg>
          <span class="text-sm text-green-800 font-medium">Votre compte créateur est maintenant actif !</span>
        </div>
      </div>
      
      <div class="space-y-3">
        <Button
          variant="primary"
          size="lg"
          on:click={() => goto('/creator/dashboard')}
        >
          Accéder à mon tableau de bord
        </Button>
        
        <Button
          variant="ghost"
          size="lg"
          on:click={() => goto('/')}
        >
          Retour à l'accueil
        </Button>
      </div>
      </div>
      
    {:else}
      <!-- Erreur -->
      <div class="text-center">
        <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </div>
        
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Erreur de paiement</h2>
        <p class="text-gray-600 mb-6">{error}</p>
        
        <div class="space-y-3">
          <Button
            variant="primary"
            size="lg"
            on:click={() => goto('/auth/register/creator')}
          >
            Réessayer l'inscription
          </Button>
          
          <Button
            variant="ghost"
            size="lg"
            on:click={() => goto('/')}
          >
            Retour à l'accueil
          </Button>
        </div>
      </div>
    {/if}
  </div>
</div>