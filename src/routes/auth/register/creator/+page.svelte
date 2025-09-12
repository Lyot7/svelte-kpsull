<script lang="ts">
  import Button from '../../../../ui/components/Button.svelte';
  import Input from '../../../../ui/components/Input.svelte';
  import PhoneInput from '../../../../ui/components/PhoneInput.svelte';
  import { formValidators } from '$lib/utils/validation';
  import { goto } from '$app/navigation';
  
  // État du formulaire
  let loading = false;
  let error = '';
  let success = '';
  let currentStep = 1; // 1: Infos, 2: Abonnement + Paiement
  
  // Données du formulaire créateur
  let formData = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    subscriptionType: 'annual', // 'monthly' ou 'annual'
    acceptTerms: false
  };
  
  // Prix des abonnements
  import { SUBSCRIPTION_PRICES, formatPrice } from '$lib/utils/domain';
  
  // Calcul des économies
  $: annualSavings = (SUBSCRIPTION_PRICES.monthly * 12) - SUBSCRIPTION_PRICES.annual;
  
  // Validation réactive
  $: validation = formValidators.auth.register(formData);
  $: isValidStep1 = validation.isValid;
  $: isValidStep2 = formData.subscriptionType && formData.acceptTerms;
  
  function nextStep() {
    if (currentStep === 1 && isValidStep1) {
      currentStep = 2;
      error = '';
    } else {
      error = 'Veuillez corriger les erreurs du formulaire';
    }
  }
  
  function prevStep() {
    if (currentStep > 1) {
      currentStep = currentStep - 1;
      error = '';
    }
  }
  
  // Gestion de la soumission du paiement
  async function handlePayment() {
    if (!isValidStep2) {
      error = 'Veuillez choisir un abonnement et accepter les conditions';
      return;
    }
    
    loading = true;
    error = '';
    
    try {
      // Créer le compte d'abord
      const registerResponse = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          role: 'creator'
        })
      });
      
      const registerResult = await registerResponse.json();
      
      if (!registerResponse.ok) {
        error = registerResult.error || 'Erreur lors de la création du compte';
        return;
      }
      
      // Se connecter automatiquement après la création du compte
      const loginResponse = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      });
      
      if (!loginResponse.ok) {
        const loginResult = await loginResponse.json();
        error = loginResult.error || 'Erreur lors de la connexion';
        return;
      }
      
      // Créer la session de paiement Stripe
      const paymentResponse = await fetch('/api/creator/subscription/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscriptionType: formData.subscriptionType,
          userEmail: formData.email,
          userId: registerResult.userId,
          userRole: 'creator'
        })
      });
      
      const paymentResult = await paymentResponse.json();
      
      if (paymentResponse.ok && paymentResult.url) {
        // Rediriger vers Stripe Checkout
        window.location.href = paymentResult.url;
      } else {
        error = paymentResult.error || 'Erreur lors de la création du paiement';
      }
    } catch (err) {
      error = 'Erreur de connexion au serveur';
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head>
  <title>Créer un compte créateur | KPSULL</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
  <div class="sm:mx-auto sm:w-full sm:max-w-md">
    <!-- Logo et titre -->
    <div class="flex justify-center">
      <a href="/" class="flex items-center space-x-3">
        <div class="w-12 h-12 flex items-center justify-center">
          <img src="/svelte-logo.svg" alt="Logo KPSULL" class="w-full h-full" />
        </div>
        <span class="font-asimovian text-2xl font-bold text-gray-900">KPSULL</span>
      </a>
    </div>
    
    <h2 class="mt-6 text-center text-3xl font-bold text-gray-900">
      Créer votre compte créateur
    </h2>
    
    <p class="mt-2 text-center text-sm text-gray-600">
      Vendez vos créations et développez votre activité
    </p>
    
    <!-- Indicateur d'étapes -->
    <div class="mt-6 flex items-center justify-center space-x-4">
      <div class="flex items-center space-x-2">
        <div class="w-8 h-8 rounded-full {currentStep >= 1 ? 'bg-[#ea580c] text-white' : 'bg-gray-200 text-gray-600'} flex items-center justify-center text-sm font-medium">
          1
        </div>
        <span class="text-sm {currentStep >= 1 ? 'text-[#ea580c]' : 'text-gray-500'}">Informations</span>
      </div>
      
      <div class="w-8 h-1 {currentStep >= 2 ? 'bg-[#ea580c]' : 'bg-gray-200'} rounded"></div>
      
      <div class="flex items-center space-x-2">
        <div class="w-8 h-8 rounded-full {currentStep >= 2 ? 'bg-[#ea580c] text-white' : 'bg-gray-200 text-gray-600'} flex items-center justify-center text-sm font-medium">
          2
        </div>
        <span class="text-sm {currentStep >= 2 ? 'text-[#ea580c]' : 'text-gray-500'}">Abonnement & Paiement</span>
      </div>
    </div>
  </div>

  <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
    <div class="bg-white py-8 px-4 shadow-lg sm:rounded-2xl sm:px-10">
      
      <!-- Messages -->
      {#if error}
        <div class="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4">
          <div class="flex">
            <span class="text-red-500 mr-2">⚠️</span>
            <p class="text-sm text-red-800">{error}</p>
          </div>
        </div>
      {/if}
      
      {#if success}
        <div class="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4">
          <div class="flex">
            <span class="text-green-500 mr-2">✅</span>
            <p class="text-sm text-green-800">{success}</p>
          </div>
        </div>
      {/if}
      
      {#if currentStep === 1}
        <!-- Étape 1: Informations personnelles -->
        <form class="space-y-6" on:submit|preventDefault={nextStep}>
          
          <!-- Nom et prénom -->
          <div class="grid grid-cols-2 gap-4">
            <Input
              type="text"
              label="Prénom"
              placeholder="Jane"
              bind:value={formData.firstName}
              required
              icon="👤"
              autocomplete="given-name"
              error={validation.errors.firstName}
            />
            
            <Input
              type="text"
              label="Nom"
              placeholder="Smith"
              bind:value={formData.lastName}
              required
              autocomplete="family-name"
              error={validation.errors.lastName}
            />
          </div>
          
          <!-- Email -->
          <Input
            type="email"
            label="Adresse email"
            placeholder="jane.smith@exemple.com"
            bind:value={formData.email}
            required
            icon="📧"
            autocomplete="email"
            error={validation.errors.email}
          />
          
          <!-- Téléphone -->
          <PhoneInput
            label="Téléphone"
            placeholder="06 12 34 56 78"
            bind:value={formData.phone}
            required
            error={validation.errors.phone}
          />
          
          <!-- Mot de passe -->
          <Input
            type="password"
            label="Mot de passe"
            placeholder="••••••••"
            bind:value={formData.password}
            required
            icon="🔒"
            autocomplete="new-password"
            hint="Minimum 8 caractères"
            error={validation.errors.password}
          />
          
          <!-- Confirmation mot de passe -->
          <Input
            type="password"
            label="Confirmer le mot de passe"
            placeholder="••••••••"
            bind:value={formData.confirmPassword}
            required
            autocomplete="new-password"
            error={validation.errors.confirmPassword}
          />
          
          <!-- Bouton suivant -->
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={!isValidStep1}
            fullWidth
          >
            Continuer vers l'abonnement →
          </Button>
        </form>
        
      {:else if currentStep === 2}
        <!-- Étape 2: Choix de l'abonnement -->
        <form class="space-y-6" on:submit|preventDefault={handlePayment}>
          
          <div class="text-center mb-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-2">Choisissez votre abonnement</h3>
            <p class="text-sm text-gray-600">Nécessaire pour vendre sur KPSULL</p>
          </div>
          
          <!-- Options d'abonnement -->
          <div class="space-y-4">
            
            <!-- Abonnement mensuel -->
            <label class="relative block p-4 border rounded-2xl cursor-pointer {formData.subscriptionType === 'monthly' ? 'border-[#ea580c] bg-[#ea580c]/5' : 'border-gray-200 hover:border-gray-300'}">
              <input
                type="radio"
                bind:group={formData.subscriptionType}
                value="monthly"
                class="sr-only"
              />
              <div class="flex items-center justify-between">
                <div>
                  <div class="flex items-center space-x-3">
                    <div class="w-4 h-4 rounded-full border-2 {formData.subscriptionType === 'monthly' ? 'border-[#ea580c] bg-[#ea580c]' : 'border-gray-300'}">
                      {#if formData.subscriptionType === 'monthly'}
                        <div class="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                      {/if}
                    </div>
                    <span class="font-medium text-gray-900">Abonnement mensuel</span>
                  </div>
                  <p class="text-sm text-gray-600 mt-1 ml-7">Facturation mensuelle</p>
                </div>
                <div class="text-right">
                  <p class="text-lg font-bold text-gray-900">{formatPrice(SUBSCRIPTION_PRICES.monthly)}</p>
                  <p class="text-sm text-gray-500">par mois</p>
                </div>
              </div>
            </label>
            
            <!-- Abonnement annuel -->
            <label class="relative block p-4 border rounded-2xl cursor-pointer {formData.subscriptionType === 'annual' ? 'border-[#ea580c] bg-[#ea580c]/5' : 'border-gray-200 hover:border-gray-300'}">
              <input
                type="radio"
                bind:group={formData.subscriptionType}
                value="annual"
                class="sr-only"
              />
              
              <!-- Badge économies -->
              <div class="absolute -top-3 right-4">
                <span class="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                  Économisez {annualSavings}€
                </span>
              </div>
              
              <div class="flex items-center justify-between">
                <div>
                  <div class="flex items-center space-x-3">
                    <div class="w-4 h-4 rounded-full border-2 {formData.subscriptionType === 'annual' ? 'border-[#ea580c] bg-[#ea580c]' : 'border-gray-300'}">
                      {#if formData.subscriptionType === 'annual'}
                        <div class="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                      {/if}
                    </div>
                    <span class="font-medium text-gray-900">Abonnement annuel</span>
                  </div>
                  <p class="text-sm text-gray-600 mt-1 ml-7">2 mois gratuits</p>
                </div>
                <div class="text-right">
                  <p class="text-lg font-bold text-gray-900">{formatPrice(SUBSCRIPTION_PRICES.annual)}</p>
                  <p class="text-sm text-gray-500">par an</p>
                  <p class="text-xs text-green-600">≈ 83€/mois</p>
                </div>
              </div>
            </label>
          </div>
          
          <!-- Conditions d'utilisation -->
          <div class="flex items-start space-x-3">
            <input
              type="checkbox"
              id="acceptTermsCreator"
              bind:checked={formData.acceptTerms}
              class="mt-1 w-4 h-4 text-[#ea580c] border-gray-300 rounded focus:ring-[#ea580c]"
              required
            />
            <label for="acceptTermsCreator" class="text-sm text-gray-600">
              J'accepte les 
              <a href="/terms" class="text-[#ea580c] hover:text-[#dc2626] transition-colors" target="_blank">
                conditions d'utilisation
              </a>, 
              les 
              <a href="/creator-terms" class="text-[#ea580c] hover:text-[#dc2626] transition-colors" target="_blank">
                conditions de vente
              </a>
              et la 
              <a href="/privacy" class="text-[#ea580c] hover:text-[#dc2626] transition-colors" target="_blank">
                politique de confidentialité
              </a>
            </label>
          </div>
          
          <!-- Boutons -->
          <div class="space-y-3">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              {loading}
              disabled={!isValidStep2}
              fullWidth
            >
              {#if loading}
                Création du compte...
              {:else}
                Créer mon compte et procéder au paiement
              {/if}
            </Button>
            
            <Button
              type="button"
              variant="ghost"
              size="lg"
              on:click={prevStep}
              fullWidth
            >
              ← Retour aux informations
            </Button>
          </div>
        </form>
      {/if}
      
      <!-- Liens -->
      <div class="mt-6 space-y-3 text-center text-sm">
        <div>
          <a href="/auth/register" class="text-[#ea580c] hover:text-[#dc2626] transition-colors">
            ← Choisir un autre type de compte
          </a>
        </div>
        <div>
          Déjà un compte ? 
          <a href="/auth" class="text-[#ea580c] hover:text-[#dc2626] transition-colors">
            Se connecter
          </a>
        </div>
      </div>
    </div>
  </div>
</div>
