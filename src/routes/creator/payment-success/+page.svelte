<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import Button from '../../../ui/components/Button.svelte';
  import Alert from '../../../ui/components/Alert.svelte';
  
  let sessionId = '';
  let loading = true;
  let error = '';
  let subscriptionDetails: any = null;
  
  onMount(async () => {
    // Récupérer l'ID de session depuis l'URL
    sessionId = $page.url.searchParams.get('session_id') || '';
    
    if (!sessionId) {
      error = 'Aucune session de paiement trouvée';
      loading = false;
      return;
    }
    
    try {
      // Vérifier le statut de la session Stripe
      const response = await fetch(`/api/subscriptions/verify-payment?session_id=${sessionId}`);
      const result = await response.json();
      
      if (response.ok && result.success) {
        subscriptionDetails = result.subscription;
        // Rediriger vers le dashboard après 3 secondes
        setTimeout(() => {
          goto('/creator/dashboard');
        }, 3000);
      } else {
        error = result.error || 'Erreur lors de la vérification du paiement';
      }
    } catch (err) {
      console.error('Erreur lors de la vérification du paiement:', err);
      error = 'Erreur de connexion au serveur';
    } finally {
      loading = false;
    }
  });
  
  function goToDashboard() {
    goto('/creator/dashboard');
  }
</script>

<svelte:head>
  <title>Paiement réussi | KPSULL</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
  <div class="max-w-md w-full space-y-8">
    <div class="text-center">
      <!-- Icône de succès -->
      <div class="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-green-100 mb-6">
        <svg class="h-10 w-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
        </svg>
      </div>
      
      <h1 class="text-3xl font-bold text-gray-900 mb-2">Paiement réussi !</h1>
      <p class="text-lg text-gray-600 mb-8">Votre abonnement KPSULL a été activé avec succès</p>
    </div>
    
    <!-- Contenu principal -->
    <div class="bg-white rounded-2xl shadow-lg p-8">
      {#if loading}
        <div class="text-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ea580c] mx-auto mb-4"></div>
          <p class="text-gray-600">Vérification de votre paiement...</p>
        </div>
      {:else if error}
        <Alert type="error" message={error} />
        <div class="mt-6">
          <Button variant="primary" on:click={goToDashboard} fullWidth>
            Retour au tableau de bord
          </Button>
        </div>
      {:else if subscriptionDetails}
        <div class="space-y-6">
          <!-- Détails de l'abonnement -->
          <div class="bg-green-50 rounded-2xl p-6">
            <h3 class="text-lg font-semibold text-green-900 mb-4">Détails de votre abonnement</h3>
            <div class="space-y-3">
              <div class="flex justify-between">
                <span class="text-green-700">Plan :</span>
                <span class="font-semibold text-green-900">
                  {subscriptionDetails.plan === 'monthly' ? 'Mensuel' : 'Annuel'}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-green-700">Prix :</span>
                <span class="font-semibold text-green-900">
                  {subscriptionDetails.plan === 'monthly' ? '99,99€' : '999,99€'}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-green-700">Statut :</span>
                <span class="font-semibold text-green-900">Actif</span>
              </div>
              <div class="flex justify-between">
                <span class="text-green-700">Prochaine facturation :</span>
                <span class="font-semibold text-green-900">
                  {subscriptionDetails.plan === 'monthly' ? 'Dans 1 mois' : 'Dans 1 an'}
                </span>
              </div>
            </div>
          </div>
          
          <!-- Fonctionnalités débloquées -->
          <div class="bg-blue-50 rounded-2xl p-6">
            <h3 class="text-lg font-semibold text-blue-900 mb-4">Fonctionnalités débloquées</h3>
            <ul class="space-y-2">
              <li class="flex items-center text-blue-800">
                <svg class="h-5 w-5 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
                Création et publication de produits
              </li>
              <li class="flex items-center text-blue-800">
                <svg class="h-5 w-5 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
                Gestion de votre catalogue
              </li>
              <li class="flex items-center text-blue-800">
                <svg class="h-5 w-5 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
                Suivi des commandes
              </li>
              <li class="flex items-center text-blue-800">
                <svg class="h-5 w-5 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
                Statistiques détaillées
              </li>
              <li class="flex items-center text-blue-800">
                <svg class="h-5 w-5 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
                Support prioritaire
              </li>
            </ul>
          </div>
          
          <!-- Message de redirection -->
          <div class="bg-amber-50 rounded-2xl p-4">
            <p class="text-amber-800 text-center">
              <svg class="h-5 w-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              Redirection automatique vers votre tableau de bord dans 3 secondes...
            </p>
          </div>
          
          <!-- Bouton d'action -->
          <Button variant="primary" on:click={goToDashboard} fullWidth size="lg">
            Accéder à mon tableau de bord
          </Button>
        </div>
      {/if}
    </div>
    
    <!-- Footer -->
    <div class="text-center">
      <p class="text-sm text-gray-500">
        Besoin d'aide ? 
        <a href="mailto:support@kpsull.com" class="text-[#ea580c] hover:text-[#dc2626] transition-colors">
          Contactez notre support
        </a>
      </p>
    </div>
  </div>
</div>
