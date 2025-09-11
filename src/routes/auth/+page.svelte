<script lang="ts">
  import Button from '../../ui/components/Button.svelte';
  import Input from '../../ui/components/Input.svelte';
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  import { cartStore } from '../../ui/stores/cartStore';
  import { invalidateAll } from '$app/navigation';
  
  // État du formulaire
  let isLogin = true;
  let loading = false;
  let error = '';
  let emailError = '';
  let passwordError = '';
  
  // Données du formulaire
  let email = '';
  let password = '';
  
  // Basculer entre connexion et création de compte
  function toggleMode() {
    isLogin = !isLogin;
    error = '';
  }
  
  // Validation de l'email avec regex
  function isValidEmail(email: string) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Gestion de la soumission
  async function handleSubmit() {
    // Réinitialiser les erreurs
    emailError = '';
    passwordError = '';
    error = '';
    
    // Validation des champs
    let hasError = false;
    
    if (!email) {
      emailError = 'L\'adresse email est requise';
      hasError = true;
    } else if (!isValidEmail(email)) {
      emailError = 'Format d\'email invalide';
      hasError = true;
    }
    
    if (!password) {
      passwordError = 'Le mot de passe est requis';
      hasError = true;
    }
    
    if (hasError) return;
    
    loading = true;
    
    try {
      if (isLogin) {
        // Connexion
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        
        const result = await response.json();
        
        if (response.ok) {
          // Transférer le panier local vers l'utilisateur connecté
          try {
            await cartStore.transferToUser();
          } catch (cartError) {
            console.error('Erreur lors du transfert du panier:', cartError);
            // Ne pas bloquer la connexion si le transfert échoue
          }
          
          // Recharger les données du layout (header)
          await invalidateAll();
          
          // Redirection selon le rôle
          if (result.user.role === 'creator') {
            goto('/creator/dashboard');
          } else {
            goto('/');
          }
        } else {
          // Afficher des messages d'erreur spécifiques
          if (result.error === 'Email ou mot de passe incorrect') {
            // Vérifier si l'email existe dans la base de données
            const checkEmailResponse = await fetch(`/api/auth/check-email?email=${encodeURIComponent(email)}`, {
              method: 'GET'
            });
            
            const checkEmailResult = await checkEmailResponse.json();
            
            if (checkEmailResult.exists) {
              // L'email existe, donc c'est le mot de passe qui est incorrect
              passwordError = 'Mot de passe incorrect';
            } else {
              // L'email n'existe pas
              emailError = 'Aucun compte associé à cette adresse email';
            }
          } else {
            error = result.error || 'Erreur de connexion';
          }
        }
      } else {
        // Redirection vers le choix du type de compte
        goto('/auth/register');
      }
    } catch (err) {
      error = 'Erreur de connexion au serveur';
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head>
  <title>{isLogin ? 'Se connecter' : 'Créer un compte'} | KPSULL</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
  <div class="sm:mx-auto sm:w-full sm:max-w-md">
    <!-- Logo KPSULL -->
    <div class="flex justify-center">
      <a href="/" class="flex items-center space-x-3">
        <div class="w-12 h-12 bg-[#ea580c] rounded-2xl flex items-center justify-center">
          <span class="text-white font-bold text-xl">K</span>
        </div>
        <span class="font-asimovian text-2xl font-bold text-gray-900">KPSULL</span>
      </a>
    </div>
    
    <h2 class="mt-6 text-center text-3xl font-bold text-gray-900">
      {isLogin ? 'Connectez-vous à votre compte' : 'Créez votre compte'}
    </h2>
    
    <p class="mt-2 text-center text-sm text-gray-600">
      {#if isLogin}
        Pas encore de compte ?
        <button 
          class="font-medium text-[#ea580c] hover:text-[#dc2626] transition-colors"
          on:click={toggleMode}
        >
          Créez-en un
        </button>
      {:else}
        Déjà un compte ?
        <button 
          class="font-medium text-[#ea580c] hover:text-[#dc2626] transition-colors"
          on:click={toggleMode}
        >
          Connectez-vous
        </button>
      {/if}
    </p>
  </div>

  <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
    <div class="bg-white py-8 px-4 shadow-lg sm:rounded-2xl sm:px-10">
      <form class="space-y-6" on:submit|preventDefault={handleSubmit}>
        
        <!-- Messages d'erreur -->
        {#if error}
          <div class="bg-red-50 border border-red-200 rounded-2xl p-4">
            <div class="flex">
              <span class="text-red-500 mr-2">⚠️</span>
              <p class="text-sm text-red-800">{error}</p>
            </div>
          </div>
        {/if}
        
        <!-- Email -->
        <Input
          type="email"
          label="Adresse email"
          placeholder="votre.email@exemple.com"
          bind:value={email}
          required
          icon="📧"
          autocomplete="email"
          error={emailError}
        />
        
        <!-- Mot de passe -->
        <Input
          type="password"
          label="Mot de passe"
          placeholder="••••••••"
          bind:value={password}
          required
          icon="🔒"
          autocomplete={isLogin ? 'current-password' : 'new-password'}
          hint={!isLogin ? 'Minimum 8 caractères' : ''}
          error={passwordError}
        />
        
        <!-- Bouton de soumission -->
        <Button
          type="submit"
          variant="primary"
          size="lg"
          {loading}
          fullWidth
        >
          {#if loading}
            Connexion...
          {:else if isLogin}
            Se connecter
          {:else}
            Continuer
          {/if}
        </Button>
        
        <!-- Liens additionnels -->
        {#if isLogin}
          <div class="text-center">
            <a 
              href="/auth/forgot-password" 
              class="text-sm text-[#ea580c] hover:text-[#dc2626] transition-colors"
            >
              Mot de passe oublié ?
            </a>
          </div>
        {/if}
      </form>
      
      <!-- Séparateur -->
      <div class="mt-6">
        <div class="relative">
          <div class="absolute inset-0 flex items-center">
            <div class="w-full border-t border-gray-300"></div>
          </div>
          <div class="relative flex justify-center text-sm">
            <span class="px-2 bg-white text-gray-500">Ou</span>
          </div>
        </div>
      </div>
      
      <!-- Lien vers création de compte -->
      <div class="mt-6">
        <Button
          variant="secondary"
          size="lg"
          href="/auth/register"
          fullWidth
        >
          Créer un compte
        </Button>
      </div>
    </div>
  </div>
</div>
