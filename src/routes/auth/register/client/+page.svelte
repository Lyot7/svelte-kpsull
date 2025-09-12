<script lang="ts">
  import Button from '../../../../ui/components/Button.svelte';
  import Input from '../../../../ui/components/Input.svelte';
  import PhoneInput from '../../../../ui/components/PhoneInput.svelte';
  import { formValidators } from '$lib/utils/validation';
  import { AuthHelpers, LoadingHelpers, createFormState, MessageHelpers } from '$lib/utils/form-helpers';
  import type { RegisterFormData } from '$lib/types/shared';
  
  // État du formulaire
  let formState = createFormState();
  let accountCreated = false;
  
  // Données du formulaire client
  let formData: RegisterFormData = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    acceptTerms: false
  };
  
  // Validation réactive
  $: validation = formValidators.auth.register(formData);
  $: isValidForm = validation.isValid;
  
  // Gestion de la soumission
  async function handleSubmit() {
    if (!isValidForm) {
      MessageHelpers.showError('Veuillez corriger les erreurs du formulaire', (msg) => formState.error = msg);
      return;
    }
    
    // Inscription avec gestion du loading
    await LoadingHelpers.withLoading(
      (loading) => { formState.loading = loading; },
      async () => {
        const success = await AuthHelpers.handleRegister(
          { ...formData, role: 'client' },
          (error) => {
            MessageHelpers.showError(error, (msg) => formState.error = msg);
          }
        );
        
        if (success) {
          accountCreated = true;
          // Redirection automatique après 1 seconde
          setTimeout(() => {
            window.location.href = '/';
          }, 1000);
        }
      }
    );
  }
</script>

<svelte:head>
  <title>Créer un compte client | KPSULL</title>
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
      Créer votre compte client
    </h2>
    
    <p class="mt-2 text-center text-sm text-gray-600">
      Rejoignez notre communauté d'acheteurs passionnés
    </p>
  </div>

  <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
    <div class="bg-white py-8 px-4 shadow-lg sm:rounded-2xl sm:px-10">
      
      {#if accountCreated}
        <!-- Message de succès -->
        <div class="text-center">
          <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span class="text-3xl">✅</span>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">Compte créé avec succès !</h3>
          <p class="text-gray-600 mb-4">Bienvenue dans la communauté KPSULL</p>
          <div class="bg-blue-50 border border-blue-200 rounded-2xl p-4">
            <div class="flex items-center justify-center">
              <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
              <p class="text-sm text-blue-800">Redirection vers l'accueil...</p>
            </div>
          </div>
        </div>
      {:else}
        <!-- Messages d'erreur -->
        {#if formState.error}
          <div class="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4">
            <div class="flex">
              <span class="text-red-500 mr-2">⚠️</span>
              <p class="text-sm text-red-800">{formState.error}</p>
            </div>
          </div>
        {/if}
        
        <!-- Formulaire -->
        <form class="space-y-6" on:submit|preventDefault={handleSubmit}>
        
        <!-- Nom et prénom -->
        <div class="grid grid-cols-2 gap-4">
          <Input
            type="text"
            label="Prénom"
            placeholder="John"
            bind:value={formData.firstName}
            required
            icon="👤"
            autocomplete="given-name"
            error={validation.errors.firstName}
          />
          
          <Input
            type="text"
            label="Nom"
            placeholder="Doe"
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
          placeholder="john.doe@exemple.com"
          bind:value={formData.email}
          required
          icon="📧"
          autocomplete="email"
          error={validation.errors.email}
        />
        
        <!-- Téléphone (optionnel) -->
        <PhoneInput
          label="Téléphone (optionnel)"
          placeholder="06 12 34 56 78"
          bind:value={formData.phone}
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
          error={formData.password && formData.password.length < 8 ? 'Le mot de passe doit contenir au moins 8 caractères' : ''}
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
          success={formData.confirmPassword && !validation.errors.confirmPassword ? 'Les mots de passe correspondent' : ''}
        />
        
        <!-- Conditions d'utilisation -->
        <div class="flex items-start space-x-3">
          <input
            type="checkbox"
            id="acceptTerms"
            bind:checked={formData.acceptTerms}
            class="mt-1 w-4 h-4 text-[#ea580c] border-gray-300 rounded focus:ring-[#ea580c]"
            required
          />
          <label for="acceptTerms" class="text-sm text-gray-600">
            J'accepte les 
            <a href="/terms" class="text-[#ea580c] hover:text-[#dc2626] transition-colors" target="_blank">
              conditions d'utilisation
            </a> 
            et la 
            <a href="/privacy" class="text-[#ea580c] hover:text-[#dc2626] transition-colors" target="_blank">
              politique de confidentialité
            </a>
          </label>
        </div>
        
        <!-- Bouton de création -->
        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={formState.loading}
          disabled={!isValidForm}
          fullWidth
        >
          {#if formState.loading}
            Création du compte...
          {:else}
            Créer mon compte client
          {/if}
        </Button>
        </form>
        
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
      {/if}
    </div>
  </div>
</div>
