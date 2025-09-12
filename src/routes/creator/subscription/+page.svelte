<script lang="ts">
  import { onMount } from 'svelte';
  import Button from '../../../ui/components/Button.svelte';
  import { SubscriptionEntity, type Subscription, type SubscriptionType, SUBSCRIPTION_PRICES } from '../../../domain/entities/subscription';
  import { invalidateAll } from '$app/navigation';
  
  // Données du serveur
  export let data;
  
  // État de la page
  let subscription = data.subscription;
  let billingHistory = data.billingHistory;
  let loading = false;
  let processing = false;
  let error: string | null = null;
  let successMessage: string | null = null;
  let showConfirmModal = false;
  let confirmAction: () => Promise<void> = async () => {};
  let confirmMessage = '';
  let confirmTitle = '';
  
  // État du flux d'abonnement
  let currentStep = 1; // 1: Sélection plan, 2: Validation formulaire, 3: Paiement
  let selectedPlan: string | null = null;
  let subscriptionForm = {
    firstName: data.user?.firstName || '',
    lastName: data.user?.lastName || '',
    email: data.user?.email || '',
    phone: '',
    company: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'France'
  };
  let formErrors: Record<string, string> = {};
  
  // Fonctions pour gérer les étapes
  function selectPlan(planId: string) {
    selectedPlan = planId;
    currentStep = 2;
  }
  
  function validateForm() {
    formErrors = {};
    let isValid = true;
    
    if (!subscriptionForm.firstName.trim()) {
      formErrors.firstName = 'Le prénom est requis';
      isValid = false;
    }
    
    if (!subscriptionForm.lastName.trim()) {
      formErrors.lastName = 'Le nom est requis';
      isValid = false;
    }
    
    if (!subscriptionForm.email.trim()) {
      formErrors.email = 'L\'email est requis';
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(subscriptionForm.email)) {
      formErrors.email = 'Format d\'email invalide';
      isValid = false;
    }
    
    if (!subscriptionForm.phone.trim()) {
      formErrors.phone = 'Le téléphone est requis';
      isValid = false;
    }
    
    if (!subscriptionForm.address.trim()) {
      formErrors.address = 'L\'adresse est requise';
      isValid = false;
    }
    
    if (!subscriptionForm.city.trim()) {
      formErrors.city = 'La ville est requise';
      isValid = false;
    }
    
    if (!subscriptionForm.postalCode.trim()) {
      formErrors.postalCode = 'Le code postal est requis';
      isValid = false;
    }
    
    return isValid;
  }
  
  function proceedToPayment() {
    if (validateForm()) {
      currentStep = 3;
    }
  }
  
  function goBackToStep(step: number) {
    currentStep = step;
  }
  
  // Plans d'abonnement disponibles
  const subscriptionPlans = [
    {
      id: 'monthly',
      title: 'Abonnement Mensuel',
      price: SUBSCRIPTION_PRICES.monthly,
      period: 'par mois',
      features: [
        'Accès à toutes les fonctionnalités',
        'Nombre illimité de produits',
        'Support par email',
        'Statistiques de vente'
      ],
      recommended: false
    },
    {
      id: 'annual',
      title: 'Abonnement Annuel',
      price: SUBSCRIPTION_PRICES.annual,
      period: 'par an',
      features: [
        'Toutes les fonctionnalités mensuelles',
        'Économisez 200€ par rapport au mensuel',
        'Outils de suivi des commandes',
        'Support client prioritaire',
        'Visibilité accrue sur la plateforme'
      ],
      recommended: true
    }
  ];
  
  // Fonctions pour afficher/masquer les messages
  function showSuccess(message: string) {
    successMessage = message;
    setTimeout(() => {
      successMessage = '';
    }, 5000);
  }
  
  function showError(message: string) {
    error = message;
    setTimeout(() => {
      error = '';
    }, 5000);
  }
  
  // Changer de plan d'abonnement
  async function changeSubscriptionType(newType: SubscriptionType) {
    if (!subscription) return;
    if (subscription.type === newType) return;
    
    processing = true;
    error = null;
    successMessage = null;
    
    try {
      const response = await fetch(`/api/subscriptions/${subscription.id}/change-plan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ newType })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors du changement d\'abonnement');
      }
      
      const updatedSubscription = await response.json();
      
      // Mettre à jour l'abonnement localement
      subscription = updatedSubscription;
      
      showSuccess(`Votre abonnement a été modifié avec succès. Vous êtes maintenant sur le plan ${newType === 'monthly' ? 'mensuel' : 'annuel'}.`);
      
      // Rafraîchir les données
      invalidateAll();
      
    } catch (err) {
      console.error('Erreur lors du changement d\'abonnement:', err);
      showError(err instanceof Error ? err.message : "Une erreur est survenue lors du changement de votre abonnement.");
    } finally {
      processing = false;
    }
  }
  
  // Annuler l'abonnement
  async function cancelSubscription() {
    if (!subscription) return;
    
    processing = true;
    error = null;
    successMessage = null;
    
    try {
      const response = await fetch(`/api/subscriptions/${subscription.id}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de l\'annulation d\'abonnement');
      }
      
      const updatedSubscription = await response.json();
      
      // Mettre à jour l'abonnement localement
      subscription = updatedSubscription;
      
      showSuccess("Votre abonnement a été annulé avec succès. Vous aurez accès à la plateforme jusqu'à la fin de votre période en cours.");
      
      // Rafraîchir les données
      invalidateAll();
      
    } catch (err) {
      console.error('Erreur lors de l\'annulation d\'abonnement:', err);
      showError(err instanceof Error ? err.message : "Une erreur est survenue lors de l'annulation de votre abonnement.");
    } finally {
      processing = false;
    }
  }
  
  // Réactiver l'abonnement
  async function reactivateSubscription() {
    if (!subscription) return;
    
    processing = true;
    error = null;
    successMessage = null;
    
    try {
      const response = await fetch(`/api/subscriptions/${subscription.id}/renew`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la réactivation d\'abonnement');
      }
      
      const updatedSubscription = await response.json();
      
      // Mettre à jour l'abonnement localement
      subscription = updatedSubscription;
      
      showSuccess("Votre abonnement a été réactivé avec succès.");
      
      // Rafraîchir les données
      invalidateAll();
      
    } catch (err) {
      console.error('Erreur lors de la réactivation d\'abonnement:', err);
      showError(err instanceof Error ? err.message : "Une erreur est survenue lors de la réactivation de votre abonnement.");
    } finally {
      processing = false;
    }
  }
  
  // Création d'un nouvel abonnement - Redirection vers le checkout
  async function createSubscription(type: SubscriptionType) {
    processing = true;
    error = null;
    successMessage = null;
    
    try {
      // Rediriger vers la page de checkout Stripe
      const plan = type === 'monthly' ? 'monthly' : 'yearly';
      window.location.href = `/creator/subscription/checkout?plan=${plan}`;
      
    } catch (err) {
      console.error('Erreur redirection checkout:', err);
      showError('Erreur lors de la redirection vers le paiement');
      processing = false;
    }
  }
  
  // Formatage monétaire
  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  }
  
  // Formatage date
  function formatDate(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date(date));
  }
  
  // Vérifier si l'abonnement expire bientôt (dans les 7 jours)
  function isNearExpiry(): boolean {
    if (!subscription) return false;
    
    const now = new Date();
    const expiry = subscription.endDate;
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays <= 7 && diffDays > 0;
  }
  
  // Calculer les jours restants
  function getDaysRemaining(): number {
    if (!subscription) return 0;
    
    const now = new Date();
    const expiry = subscription.endDate;
    const diffTime = expiry.getTime() - now.getTime();
    return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  }
  
  // Afficher la boîte de dialogue de confirmation
  function showConfirmationModal(title: string, message: string, action: () => Promise<void>) {
    confirmTitle = title;
    confirmMessage = message;
    confirmAction = action;
    showConfirmModal = true;
  }
  
  // Exécuter l'action confirmée
  async function executeConfirmedAction() {
    showConfirmModal = false;
    await confirmAction();
  }
</script>

<svelte:head>
  <title>Mon Abonnement | KPSULL</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    
    <!-- En-tête de la page -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-2">Mon Abonnement</h1>
      <p class="text-gray-600">Gérez votre abonnement et vos options de paiement</p>
    </div>
    
    <!-- Messages de notification -->
    {#if successMessage}
      <div class="bg-green-50 border border-green-200 text-green-800 rounded-2xl p-4 mb-6 flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-green-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
        <p>{successMessage}</p>
      </div>
    {/if}
    
    {#if error}
      <div class="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-4 mb-6 flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-red-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p>{error}</p>
      </div>
    {/if}
    
    {#if loading}
      <!-- État de chargement -->
      <div class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#ea580c]"></div>
        <p class="mt-4 text-gray-600">Chargement de votre abonnement...</p>
      </div>
    {:else if error && !subscription}
      <!-- Erreur de chargement -->
      <div class="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-6 mb-8">
        <div class="flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-red-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 class="text-lg font-medium">Impossible de charger votre abonnement</h3>
        </div>
        <p class="mt-2 ml-9">Veuillez réessayer ultérieurement ou contacter notre support.</p>
      </div>
    {:else if subscription}
      <!-- Abonnement existant -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <!-- Informations sur l'abonnement actuel -->
        <div class="lg:col-span-2 space-y-6">
          <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-6">Détails de l'abonnement</h2>
            
            <div class="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
              <div>
                <h3 class="text-lg font-medium text-gray-900 mb-1">
                  Plan {subscription.type === 'monthly' ? 'Mensuel' : 'Annuel'}
                </h3>
                <p class="text-sm text-gray-600">
                  {formatCurrency(subscription.type === 'monthly' ? SUBSCRIPTION_PRICES.monthly : SUBSCRIPTION_PRICES.annual)} 
                  / {subscription.type === 'monthly' ? 'mois' : 'an'}
                </p>
              </div>
              
              <div class="flex items-center">
                <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium 
                  {subscription.status === 'active' ? 'bg-green-100 text-green-800' : 
                   subscription.status === 'inactive' ? 'bg-gray-100 text-gray-800' : 
                   'bg-red-100 text-red-800'}">
                  {subscription.status === 'active' ? 'Actif' : 
                   subscription.status === 'inactive' ? 'Inactif' : 
                   'Expiré'}
                </span>
                
                {#if subscription.status === 'active' && isNearExpiry()}
                  <span class="ml-2 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                    Expire bientôt
                  </span>
                {/if}
              </div>
            </div>
            
            <!-- Dates -->
            <div class="space-y-1 mb-6">
              <p class="text-sm text-gray-600">
                Date de début: <span class="font-medium text-gray-900">{formatDate(subscription.startDate)}</span>
              </p>
              <p class="text-sm text-gray-600">
                Date d'expiration: <span class="font-medium text-gray-900">{formatDate(subscription.endDate)}</span>
              </p>
              
              {#if subscription.status === 'active'}
                <p class="text-sm font-medium {isNearExpiry() ? 'text-amber-600' : 'text-gray-900'}">
                  {getDaysRemaining()} jours restants
                </p>
              {/if}
            </div>
            
            <!-- Actions -->
            <div class="space-x-3">
              {#if subscription.status === 'active'}
                <Button 
                  variant="ghost" 
                  on:click={() => showConfirmationModal(
                    'Annuler l\'abonnement',
                    'Êtes-vous sûr de vouloir annuler votre abonnement ? Vous aurez accès à la plateforme jusqu\'à la fin de votre période en cours.',
                    cancelSubscription
                  )}
                  disabled={processing}
                >
                  Annuler l'abonnement
                </Button>
                
                {#if subscription.type === 'monthly'}
                  <Button 
                    variant="primary" 
                    on:click={() => showConfirmationModal(
                      'Passer au plan annuel',
                      'Êtes-vous sûr de vouloir passer au plan annuel ? Vous économiserez 200€ par rapport au plan mensuel.',
                      () => changeSubscriptionType('annual')
                    )}
                    disabled={processing}
                  >
                    Passer au plan annuel
                  </Button>
                {:else}
                  <Button 
                    variant="ghost" 
                    on:click={() => showConfirmationModal(
                      'Passer au plan mensuel',
                      'Êtes-vous sûr de vouloir passer au plan mensuel ? Le plan annuel est plus économique.',
                      () => changeSubscriptionType('monthly')
                    )}
                    disabled={processing}
                  >
                    Passer au plan mensuel
                  </Button>
                {/if}
              {:else}
                <Button 
                  variant="primary" 
                  on:click={() => showConfirmationModal(
                    'Réactiver l\'abonnement',
                    'Êtes-vous sûr de vouloir réactiver votre abonnement ?',
                    reactivateSubscription
                  )}
                  disabled={processing}
                >
                  Réactiver l'abonnement
                </Button>
              {/if}
            </div>
          </div>
          
          <!-- Historique de facturation -->
          <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-6">Historique de facturation</h2>
            
            {#if billingHistory.length === 0}
              <div class="text-center py-6">
                <p class="text-gray-500">Aucun historique de facturation disponible pour le moment.</p>
              </div>
            {:else}
              <div class="overflow-x-auto">
                <table class="w-full">
                  <thead>
                    <tr class="text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <th class="px-4 py-3">Date</th>
                      <th class="px-4 py-3">Description</th>
                      <th class="px-4 py-3">Montant</th>
                      <th class="px-4 py-3">Statut</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100">
                    {#each billingHistory as bill}
                      <tr class="hover:bg-gray-50">
                        <td class="px-4 py-4 whitespace-nowrap text-sm text-gray-600">{formatDate(bill.date)}</td>
                        <td class="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{bill.description}</td>
                        <td class="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{formatCurrency(bill.amount)}</td>
                        <td class="px-4 py-4 whitespace-nowrap">
                          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium 
                            {bill.status === 'paid' ? 'bg-green-100 text-green-800' : 
                             bill.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                             'bg-red-100 text-red-800'}">
                            {bill.status === 'paid' ? 'Payé' : 
                             bill.status === 'pending' ? 'En attente' : 
                             'Échoué'}
                          </span>
                        </td>
                      </tr>
                    {/each}
                  </tbody>
                </table>
              </div>
            {/if}
          </div>
        </div>
        
        <!-- Aide et FAQ -->
        <div class="space-y-6">
          <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-2">Besoin d'aide ?</h3>
            <p class="text-gray-600 mb-4">
              Notre équipe de support est disponible pour vous aider avec toutes vos questions concernant votre abonnement.
            </p>
            <Button variant="ghost" fullWidth>
              Contacter le support
            </Button>
          </div>
          
          <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-2">Comment annuler mon abonnement ?</h3>
            <p class="text-gray-600">
              Vous pouvez annuler votre abonnement à tout moment depuis cette page. L'annulation prendra effet à la fin de la période en cours. Vous continuerez à avoir accès à la plateforme jusqu'à la date d'expiration de votre abonnement.
            </p>
          </div>
        </div>
      </div>
    {:else}
      <!-- Pas d'abonnement - Afficher les options -->
      <!-- Indicateur d'étapes -->
      <div class="mb-8">
        <div class="flex items-center justify-center space-x-4">
          <div class="flex items-center">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium {currentStep >= 1 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600'}">
              1
            </div>
            <span class="ml-2 text-sm font-medium {currentStep >= 1 ? 'text-primary' : 'text-gray-500'}">Plan</span>
          </div>
          <div class="w-16 h-0.5 {currentStep >= 2 ? 'bg-primary' : 'bg-gray-200'}"></div>
          <div class="flex items-center">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium {currentStep >= 2 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600'}">
              2
            </div>
            <span class="ml-2 text-sm font-medium {currentStep >= 2 ? 'text-primary' : 'text-gray-500'}">Validation</span>
          </div>
          <div class="w-16 h-0.5 {currentStep >= 3 ? 'bg-primary' : 'bg-gray-200'}"></div>
          <div class="flex items-center">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium {currentStep >= 3 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600'}">
              3
            </div>
            <span class="ml-2 text-sm font-medium {currentStep >= 3 ? 'text-primary' : 'text-gray-500'}">Paiement</span>
          </div>
        </div>
      </div>

      <!-- Étape 1: Sélection du plan -->
      {#if currentStep === 1}
        <div class="mb-8">
          <h2 class="text-2xl font-bold text-gray-900 mb-4">Choisissez votre plan</h2>
          <p class="text-gray-600">Sélectionnez le plan qui correspond le mieux à vos besoins</p>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {#each subscriptionPlans as plan}
            <div class="bg-white rounded-2xl shadow-sm border {plan.recommended ? 'border-[#ea580c]' : 'border-gray-200'} p-6 relative">
              {#if plan.recommended}
                <div class="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-[#ea580c] text-white text-xs font-bold px-4 py-1 rounded-full">
                  Recommandé
                </div>
              {/if}
              
              <h3 class="text-xl font-bold text-gray-900 mb-2">{plan.title}</h3>
              <div class="mb-4">
                <span class="text-3xl font-bold text-gray-900">{formatCurrency(plan.price)}</span>
                <span class="text-gray-500">{plan.period}</span>
              </div>
              
              <ul class="mb-6 space-y-3">
                {#each plan.features as feature}
                  <li class="flex items-start">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-green-500 mr-2 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                    <span class="text-gray-600">{feature}</span>
                  </li>
                {/each}
              </ul>
              
              <Button 
                variant={plan.recommended ? "primary" : "ghost"} 
                fullWidth 
                on:click={() => selectPlan(plan.id)}
                disabled={processing}
              >
                Choisir ce plan
              </Button>
            </div>
          {/each}
        </div>
      {/if}

      <!-- Étape 2: Formulaire de validation -->
      {#if currentStep === 2}
        <div class="mb-8">
          <div class="flex items-center mb-6">
            <button 
              on:click={() => goBackToStep(1)}
              class="mr-4 p-2 text-gray-500 hover:text-gray-700"
              aria-label="Retour à l'étape précédente"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
              </svg>
            </button>
            <h2 class="text-2xl font-bold text-gray-900">Validez vos informations</h2>
          </div>
          
          <div class="bg-white rounded-2xl shadow-lg p-6">
            <form on:submit|preventDefault={proceedToPayment} class="space-y-6">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label for="firstName" class="block text-sm font-medium text-gray-700 mb-2">Prénom *</label>
                  <input
                    id="firstName"
                    type="text"
                    bind:value={subscriptionForm.firstName}
                    class="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                    class:border-red-500={formErrors.firstName}
                  />
                  {#if formErrors.firstName}
                    <p class="mt-1 text-sm text-red-600">{formErrors.firstName}</p>
                  {/if}
                </div>
                
                <div>
                  <label for="lastName" class="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
                  <input
                    id="lastName"
                    type="text"
                    bind:value={subscriptionForm.lastName}
                    class="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                    class:border-red-500={formErrors.lastName}
                  />
                  {#if formErrors.lastName}
                    <p class="mt-1 text-sm text-red-600">{formErrors.lastName}</p>
                  {/if}
                </div>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label for="email" class="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                  <input
                    id="email"
                    type="email"
                    bind:value={subscriptionForm.email}
                    class="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                    class:border-red-500={formErrors.email}
                  />
                  {#if formErrors.email}
                    <p class="mt-1 text-sm text-red-600">{formErrors.email}</p>
                  {/if}
                </div>
                
                <div>
                  <label for="phone" class="block text-sm font-medium text-gray-700 mb-2">Téléphone *</label>
                  <input
                    id="phone"
                    type="tel"
                    bind:value={subscriptionForm.phone}
                    class="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                    class:border-red-500={formErrors.phone}
                  />
                  {#if formErrors.phone}
                    <p class="mt-1 text-sm text-red-600">{formErrors.phone}</p>
                  {/if}
                </div>
              </div>
              
              <div>
                <label for="company" class="block text-sm font-medium text-gray-700 mb-2">Entreprise</label>
                <input
                  id="company"
                  type="text"
                  bind:value={subscriptionForm.company}
                  class="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              
              <div>
                <label for="address" class="block text-sm font-medium text-gray-700 mb-2">Adresse *</label>
                <input
                  id="address"
                  type="text"
                  bind:value={subscriptionForm.address}
                  class="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  class:border-red-500={formErrors.address}
                />
                {#if formErrors.address}
                  <p class="mt-1 text-sm text-red-600">{formErrors.address}</p>
                {/if}
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label for="city" class="block text-sm font-medium text-gray-700 mb-2">Ville *</label>
                  <input
                    id="city"
                    type="text"
                    bind:value={subscriptionForm.city}
                    class="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                    class:border-red-500={formErrors.city}
                  />
                  {#if formErrors.city}
                    <p class="mt-1 text-sm text-red-600">{formErrors.city}</p>
                  {/if}
                </div>
                
                <div>
                  <label for="postalCode" class="block text-sm font-medium text-gray-700 mb-2">Code postal *</label>
                  <input
                    id="postalCode"
                    type="text"
                    bind:value={subscriptionForm.postalCode}
                    class="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                    class:border-red-500={formErrors.postalCode}
                  />
                  {#if formErrors.postalCode}
                    <p class="mt-1 text-sm text-red-600">{formErrors.postalCode}</p>
                  {/if}
                </div>
                
                <div>
                  <label for="country" class="block text-sm font-medium text-gray-700 mb-2">Pays</label>
                  <select
                    id="country"
                    bind:value={subscriptionForm.country}
                    class="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="France">France</option>
                    <option value="Belgique">Belgique</option>
                    <option value="Suisse">Suisse</option>
                    <option value="Canada">Canada</option>
                  </select>
                </div>
              </div>
              
              <div class="flex justify-end space-x-4">
                <Button 
                  type="button"
                  variant="ghost" 
                  on:click={() => goBackToStep(1)}
                >
                  Retour
                </Button>
                <Button 
                  type="submit"
                  variant="primary"
                >
                  Continuer vers le paiement
                </Button>
              </div>
            </form>
          </div>
        </div>
      {/if}

      <!-- Étape 3: Paiement -->
      {#if currentStep === 3}
        <div class="mb-8">
          <div class="flex items-center mb-6">
            <button 
              on:click={() => goBackToStep(2)}
              class="mr-4 p-2 text-gray-500 hover:text-gray-700"
              aria-label="Retour à l'étape précédente"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
              </svg>
            </button>
            <h2 class="text-2xl font-bold text-gray-900">Finalisez votre abonnement</h2>
          </div>
          
          <div class="bg-white rounded-2xl shadow-lg p-6">
            <div class="text-center mb-6">
              <h3 class="text-xl font-bold text-gray-900 mb-2">
                Plan {selectedPlan === 'monthly' ? 'Mensuel' : 'Annuel'}
              </h3>
              <div class="mb-4">
                <span class="text-4xl font-bold text-primary">
                  {formatCurrency(selectedPlan === 'monthly' ? SUBSCRIPTION_PRICES.monthly : SUBSCRIPTION_PRICES.annual)}
                </span>
                <span class="text-gray-600 ml-2">
                  /{selectedPlan === 'monthly' ? 'mois' : 'an'}
                </span>
              </div>
            </div>
            
            <div class="text-center">
              <Button 
                variant="primary"
                fullWidth
                on:click={() => createSubscription(selectedPlan as SubscriptionType)}
                disabled={processing}
              >
                {processing ? 'Redirection...' : 'Procéder au paiement'}
              </Button>
            </div>
          </div>
        </div>
      {/if}
    {/if}
  </div>
</div>

<!-- Modal de confirmation -->
{#if showConfirmModal}
  <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <!-- Overlay -->
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true"></div>
      
      <!-- Modal -->
      <div class="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
        <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div class="sm:flex sm:items-start">
            <div class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-amber-100 sm:mx-0 sm:h-10 sm:w-10">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
              <h3 class="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                {confirmTitle}
              </h3>
              <div class="mt-2">
                <p class="text-sm text-gray-500">
                  {confirmMessage}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <button 
            type="button" 
            class="w-full inline-flex justify-center rounded-xl border border-transparent shadow-sm px-4 py-2 bg-[#ea580c] text-base font-medium text-white hover:bg-[#d15209] focus:outline-none sm:ml-3 sm:w-auto sm:text-sm"
            on:click={executeConfirmedAction}
          >
            Confirmer
          </button>
          <button 
            type="button" 
            class="mt-3 w-full inline-flex justify-center rounded-xl border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            on:click={() => showConfirmModal = false}
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}