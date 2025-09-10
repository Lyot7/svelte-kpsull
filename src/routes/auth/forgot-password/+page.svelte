<script lang="ts">
  import Button from '../../../ui/components/Button.svelte';
  import Input from '../../../ui/components/Input.svelte';
  
  // État du formulaire
  let loading = false;
  let error = '';
  let success = '';
  let email = '';
  let emailError = '';
  
  // Validation de l'email avec regex
  function isValidEmail(email: string) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
  
  // Gestion de la soumission
  async function handleSubmit() {
    // Réinitialiser les erreurs
    emailError = '';
    error = '';
    success = '';
    
    // Validation des champs
    if (!email) {
      emailError = 'L\'adresse email est requise';
      return;
    } else if (!isValidEmail(email)) {
      emailError = 'Format d\'email invalide';
      return;
    }
    
    loading = true;
    
    try {
      // Appel à l'API pour réinitialiser le mot de passe
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      
      const result = await response.json();
      
      if (response.ok) {
        success = 'Un email de réinitialisation a été envoyé à votre adresse email si celle-ci est associée à un compte.';
        email = ''; // Réinitialiser le champ email
      } else {
        error = result.error || 'Une erreur est survenue lors de la demande de réinitialisation';
      }
    } catch (err) {
      error = 'Erreur de connexion au serveur';
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head>
  <title>Mot de passe oublié | KPSULL</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
  <div class="sm:mx-auto sm:w-full sm:max-w-md">
    <!-- Logo KPSULL -->
    <div class="flex justify-center">
      <a href="/" class="flex items-center space-x-3">
        <div class="w-12 h-12 flex items-center justify-center">
          <img src="/svelte-logo.svg" alt="Logo KPSULL" class="w-full h-full" />
        </div>
        <span class="font-asimovian text-2xl font-bold text-gray-900">KPSULL</span>
      </a>
    </div>
    
    <h2 class="mt-6 text-center text-3xl font-bold text-gray-900">
      Mot de passe oublié
    </h2>
    
    <p class="mt-2 text-center text-sm text-gray-600">
      Entrez votre adresse email pour recevoir un lien de réinitialisation
    </p>
  </div>

  <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
    <div class="bg-white py-8 px-4 shadow-lg sm:rounded-2xl sm:px-10">
      <form class="space-y-6" on:submit|preventDefault={handleSubmit}>
        
        <!-- Messages -->
        {#if error}
          <div class="bg-red-50 border border-red-200 rounded-2xl p-4">
            <div class="flex">
              <span class="text-red-500 mr-2">⚠️</span>
              <p class="text-sm text-red-800">{error}</p>
            </div>
          </div>
        {/if}
        
        {#if success}
          <div class="bg-green-50 border border-green-200 rounded-2xl p-4">
            <div class="flex">
              <span class="text-green-500 mr-2">✅</span>
              <p class="text-sm text-green-800">{success}</p>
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
        
        <!-- Bouton de soumission -->
        <Button
          type="submit"
          variant="primary"
          size="lg"
          {loading}
          fullWidth
        >
          {#if loading}
            Envoi en cours...
          {:else}
            Envoyer le lien de réinitialisation
          {/if}
        </Button>
        
        <!-- Retour à la connexion -->
        <div class="text-center">
          <a 
            href="/auth" 
            class="text-sm text-[#ea580c] hover:text-[#dc2626] transition-colors"
          >
            ← Retour à la connexion
          </a>
        </div>
      </form>
    </div>
  </div>
</div>
