<script lang="ts">
  import Button from '../../../../ui/components/Button.svelte';
  import Input from '../../../../ui/components/Input.svelte';
  import { goto } from '$app/navigation';
  import { cartStore } from '../../../../ui/stores/cartStore';
  import { invalidateAll } from '$app/navigation';
  
  // État du formulaire
  let loading = false;
  let error = '';
  let success = '';
  
  // Données du formulaire client
  let formData = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    acceptTerms: false
  };
  
  // Validation
  $: passwordsMatch = formData.password === formData.confirmPassword;
  
  // Validation de l'email avec regex
  function isValidEmail(email: string) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
  
  $: emailError = formData.email && !isValidEmail(formData.email) 
    ? 'Veuillez entrer une adresse email valide' 
    : '';
  
  $: isValidForm = formData.firstName && 
                   formData.lastName && 
                   formData.email && 
                   isValidEmail(formData.email) &&
                   formData.password.length >= 8 && 
                   passwordsMatch && 
                   formData.acceptTerms;
  
  // Gestion de la soumission
  async function handleSubmit() {
    // Vérification manuelle de l'email
    if (formData.email && !isValidEmail(formData.email)) {
      error = 'Veuillez entrer une adresse email valide';
      return;
    }
    
    if (!isValidForm) {
      error = 'Veuillez corriger les erreurs du formulaire';
      return;
    }
    
    loading = true;
    error = '';
    
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          role: 'client'
        })
      });
      
      const result = await response.json();
      
      if (response.ok) {
        success = 'Compte créé avec succès ! Connexion en cours...';
        
        // Transférer le panier local vers l'utilisateur connecté
        try {
          await cartStore.transferToUser();
        } catch (cartError) {
          console.error('Erreur lors du transfert du panier:', cartError);
          // Ne pas bloquer l'inscription si le transfert échoue
        }
        
        // Recharger les données du layout (header)
        await invalidateAll();
        
        // Connexion automatique
        setTimeout(() => {
          goto('/');
        }, 2000);
      } else {
        error = result.error || 'Erreur lors de la création du compte';
      }
    } catch (err) {
      error = 'Erreur de connexion au serveur';
    } finally {
      loading = false;
    }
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
        <div class="w-12 h-12 bg-[#ea580c] rounded-2xl flex items-center justify-center">
          <span class="text-white font-bold text-xl">K</span>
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
          />
          
          <Input
            type="text"
            label="Nom"
            placeholder="Doe"
            bind:value={formData.lastName}
            required
            autocomplete="family-name"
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
          error={emailError}
        />
        
        <!-- Téléphone (optionnel) -->
        <Input
          type="tel"
          label="Téléphone (optionnel)"
          placeholder="06 12 34 56 78"
          bind:value={formData.phone}
          icon="📱"
          autocomplete="tel"
          hint="Pour les notifications de livraison"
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
          error={formData.confirmPassword && !passwordsMatch ? 'Les mots de passe ne correspondent pas' : ''}
          success={formData.confirmPassword && passwordsMatch ? 'Les mots de passe correspondent' : ''}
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
          {loading}
          disabled={!isValidForm}
          fullWidth
        >
          {#if loading}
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
    </div>
  </div>
</div>
