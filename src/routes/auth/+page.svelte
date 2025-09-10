<script lang="ts">
  import Button from '../../ui/components/Button.svelte';
  import Input from '../../ui/components/Input.svelte';
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  
  // État du formulaire
  let isLogin = true;
  let loading = false;
  let error = '';
  
  // Données du formulaire
  let email = '';
  let password = '';
  
  // Basculer entre connexion et création de compte
  function toggleMode() {
    isLogin = !isLogin;
    error = '';
  }
  
  // Gestion de la soumission
  async function handleSubmit() {
    if (!email || !password) {
      error = 'Veuillez remplir tous les champs';
      return;
    }
    
    loading = true;
    error = '';
    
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
          // Redirection selon le rôle
          if (result.user.role === 'creator') {
            goto('/creator/dashboard');
          } else {
            goto('/');
          }
        } else {
          error = result.error || 'Erreur de connexion';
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
            <div class="w-full border-t border-gray-300" />
          </div>
          <div class="relative flex justify-center text-sm">
            <span class="px-2 bg-white text-gray-500">Ou</span>
          </div>
        </div>
      </div>
      
      <!-- Lien vers inscription créateur -->
      <div class="mt-6">
        <Button
          variant="secondary"
          size="lg"
          href="/auth/creator"
          fullWidth
        >
          🎨 Je veux vendre mes créations
        </Button>
      </div>
    </div>
  </div>
</div>
