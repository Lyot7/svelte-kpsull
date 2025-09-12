<script lang="ts">
  import Input from '../../ui/components/Input.svelte';
  import Form from '../../ui/components/Form.svelte';
  import Button from '../../ui/components/Button.svelte';
  import { formValidators, clearValidationErrors } from '$lib/utils/validation';
  import { createFormState } from '$lib/utils/form-helpers';
  import { cartStore } from '../../ui/stores/cartStore';
  import { goto } from '$app/navigation';
  import { invalidateAll } from '$app/navigation';
  import type { LoginFormData, FormErrors } from '$lib/types/shared';
  
  // État du formulaire
  let formState = createFormState();
  let emailError = '';
  let passwordError = '';
  
  // Données du formulaire
  let email = '';
  let password = '';
  
  // Gestion de la soumission
  async function handleSubmit() {
    // Réinitialiser les erreurs
    emailError = '';
    passwordError = '';
    formState.error = '';
    
    // Validation du formulaire
    const validation = formValidators.auth.login({ email, password });
    
    if (!validation.isValid) {
      // Appliquer les erreurs de validation
      if (validation.errors.email) emailError = validation.errors.email;
      if (validation.errors.password) passwordError = validation.errors.password;
      return;
    }
    
    formState.loading = true;
    
    try {
      // Connexion directe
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
          formState.error = result.error || 'Erreur de connexion';
        }
      }
    } catch (err) {
      formState.error = 'Erreur de connexion au serveur';
    } finally {
      formState.loading = false;
    }
  }
</script>

<svelte:head>
  <title>Se connecter | KPSULL</title>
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
      Connectez-vous à votre compte
    </h2>
    
    <p class="mt-2 text-center text-sm text-gray-600">
      Pas encore de compte ?
      <a 
        href="/auth/register"
        class="font-medium text-[#ea580c] hover:text-[#dc2626] transition-colors"
      >
        Créez-en un
      </a>
    </p>
  </div>

  <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
    <div class="bg-white py-8 px-4 shadow-lg sm:rounded-2xl sm:px-10">
      <Form
        {formState}
        onSubmit={handleSubmit}
        submitLabel="Se connecter"
        loadingLabel="Connexion..."
      >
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
          autocomplete="current-password"
          error={passwordError}
        />
        
        <!-- Liens additionnels -->
        <div class="text-center">
          <a 
            href="/auth/forgot-password" 
            class="text-sm text-[#ea580c] hover:text-[#dc2626] transition-colors"
          >
            Mot de passe oublié ?
          </a>
        </div>
      </Form>
      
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
