<script lang="ts">
  import Button from '../../../ui/components/Button.svelte';
  import Input from '../../../ui/components/Input.svelte';
  import { type User } from '../../../domain/entities/user';
  import { invalidateAll } from '$app/navigation';
  
  // Données du serveur
  export let data;
  
  // État de la page
  let user: User = {
    ...data.user,
    phone: data.user.phone || undefined // Conversion de null à undefined pour la compatibilité avec le type User
  };
  let loading = false;
  let savingProfile = false;
  let savingPassword = false;
  let error: string | null = null;
  let successMessage: string | null = null;
  
  // Formulaire
  let formData = {
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone || '',
    email: user.email,
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };
  
  // Erreurs de validation
  let formErrors = {
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };
  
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
  
  // Validation du formulaire
  function validateForm(type: 'profile' | 'password'): boolean {
    let isValid = true;
    
    // Réinitialiser les erreurs
    formErrors = {
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
    
    if (type === 'profile') {
      // Valider prénom
      if (!formData.firstName.trim()) {
        formErrors.firstName = 'Le prénom est requis';
        isValid = false;
      }
      
      // Valider nom
      if (!formData.lastName.trim()) {
        formErrors.lastName = 'Le nom est requis';
        isValid = false;
      }
      
      // Valider téléphone (optionnel mais format correct si fourni)
      if (formData.phone && !/^(\+\d{1,3})?[\s.-]?\d{9,10}$/.test(formData.phone)) {
        formErrors.phone = 'Format de téléphone invalide';
        isValid = false;
      }
    } else if (type === 'password') {
      // Valider mot de passe actuel
      if (!formData.currentPassword) {
        formErrors.currentPassword = 'Le mot de passe actuel est requis';
        isValid = false;
      }
      
      // Valider nouveau mot de passe
      if (!formData.newPassword) {
        formErrors.newPassword = 'Le nouveau mot de passe est requis';
        isValid = false;
      } else if (formData.newPassword.length < 8) {
        formErrors.newPassword = 'Le mot de passe doit contenir au moins 8 caractères';
        isValid = false;
      }
      
      // Valider confirmation
      if (formData.newPassword !== formData.confirmPassword) {
        formErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
        isValid = false;
      }
    }
    
    return isValid;
  }
  
  // Mise à jour du profil
  async function updateProfile() {
    if (!validateForm('profile')) return;
    
    savingProfile = true;
    error = null;
    successMessage = null;
    
    try {
      const response = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la mise à jour du profil');
      }
      
      const updatedUser = await response.json();
      
      // Mettre à jour l'utilisateur localement
      user = updatedUser;
      
      showSuccess("Vos informations ont été mises à jour avec succès.");
      
      // Rafraîchir les données
      invalidateAll();
      
    } catch (err) {
      console.error('Erreur lors de la mise à jour du profil:', err);
      showError(err instanceof Error ? err.message : "Une erreur est survenue lors de la mise à jour de votre profil.");
    } finally {
      savingProfile = false;
    }
  }
  
  // Mise à jour du mot de passe
  async function updatePassword() {
    if (!validateForm('password')) return;
    
    savingPassword = true;
    error = null;
    successMessage = null;
    
    try {
      const response = await fetch('/api/user/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la mise à jour du mot de passe');
      }
      
      // Réinitialiser les champs de mot de passe
      formData.currentPassword = '';
      formData.newPassword = '';
      formData.confirmPassword = '';
      
      showSuccess("Votre mot de passe a été mis à jour avec succès.");
      
    } catch (err) {
      console.error('Erreur lors de la mise à jour du mot de passe:', err);
      showError(err instanceof Error ? err.message : "Une erreur est survenue lors de la mise à jour de votre mot de passe.");
    } finally {
      savingPassword = false;
    }
  }
  
  // Formater la date
  function formatDate(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  }
</script>

<svelte:head>
  <title>Mon Compte Créateur | KPSULL</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    
    <!-- En-tête de la page -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-2">Mon Compte</h1>
      <p class="text-gray-600">Gérez vos informations personnelles et vos paramètres</p>
    </div>
    
    {#if loading}
      <!-- État de chargement -->
      <div class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#ea580c]"></div>
        <p class="mt-4 text-gray-600">Chargement de vos informations...</p>
      </div>
    {:else if error && !user}
      <!-- Erreur de chargement -->
      <div class="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-6 mb-8">
        <div class="flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-red-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p>{error}</p>
        </div>
        <div class="mt-4">
                    <Button variant="secondary" on:click={() => invalidateAll()}>
                      Réessayer
                    </Button>
        </div>
      </div>
    {:else if user}
      <!-- Notification de succès -->
      {#if successMessage}
        <div class="bg-green-50 border border-green-200 text-green-800 rounded-2xl p-6 mb-8">
          <div class="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-green-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            <p>{successMessage}</p>
          </div>
        </div>
      {/if}
      
      <!-- Grille principale -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <!-- Colonne de gauche - Informations de compte -->
        <div class="lg:col-span-2">
          <div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div class="p-6 border-b border-gray-200">
              <h2 class="text-xl font-semibold text-gray-900">Informations personnelles</h2>
            </div>
            
            <div class="p-6">
              <!-- Formulaire de profil -->
              <form on:submit|preventDefault={updateProfile} class="space-y-6">
                <!-- Prénom et Nom -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input 
                    label="Prénom" 
                    name="firstName" 
                    type="text" 
                    bind:value={formData.firstName}
                    error={formErrors.firstName}
                    required
                  />
                  <Input 
                    label="Nom" 
                    name="lastName" 
                    type="text" 
                    bind:value={formData.lastName}
                    error={formErrors.lastName}
                    required
                  />
                </div>
                
                <!-- Email et Téléphone -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input 
                    label="Email" 
                    name="email" 
                    type="email" 
                    value={formData.email}
                    disabled
                    placeholder="L'email ne peut pas être modifié"
                  />
                  <Input 
                    label="Téléphone" 
                    name="phone" 
                    type="tel" 
                    bind:value={formData.phone}
                    error={formErrors.phone}
                    placeholder="+33612345678"
                  />
                </div>
                
                <!-- Bouton de soumission -->
                <div class="flex justify-end">
                  <Button 
                    variant="primary" 
                    type="submit" 
                    disabled={savingProfile}
                  >
                    {#if savingProfile}
                      <span class="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                    {/if}
                    Enregistrer les modifications
                  </Button>
                </div>
              </form>
            </div>
          </div>
          
          <!-- Sécurité - Changement de mot de passe -->
          <div class="mt-8 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div class="p-6 border-b border-gray-200">
              <h2 class="text-xl font-semibold text-gray-900">Sécurité</h2>
            </div>
            
            <div class="p-6">
              <!-- Formulaire de mot de passe -->
              <form on:submit|preventDefault={updatePassword} class="space-y-6">
                <Input 
                  label="Mot de passe actuel" 
                  name="currentPassword" 
                  type="password" 
                  bind:value={formData.currentPassword}
                  error={formErrors.currentPassword}
                  required
                />
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input 
                    label="Nouveau mot de passe" 
                    name="newPassword" 
                    type="password" 
                    bind:value={formData.newPassword}
                    error={formErrors.newPassword}
                    required
                  />
                  <Input 
                    label="Confirmer le mot de passe" 
                    name="confirmPassword" 
                    type="password" 
                    bind:value={formData.confirmPassword}
                    error={formErrors.confirmPassword}
                    required
                  />
                </div>
                
                <!-- Bouton de soumission -->
                <div class="flex justify-end">
                  <Button 
                    variant="primary" 
                    type="submit" 
                    disabled={savingPassword}
                  >
                    {#if savingPassword}
                      <span class="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                    {/if}
                    Mettre à jour le mot de passe
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
        
        <!-- Colonne de droite - Informations de compte et liens rapides -->
        <div>
          <!-- Résumé du compte -->
          <div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div class="p-6 border-b border-gray-200">
              <h2 class="text-xl font-semibold text-gray-900">Résumé du compte</h2>
            </div>
            
            <div class="p-6">
              <div class="space-y-4">
                <!-- Avatar et nom -->
                <div class="flex items-center space-x-4">
                  <div class="w-16 h-16 bg-[#ea580c]/10 rounded-full flex items-center justify-center">
                    <span class="text-[#ea580c] text-xl font-semibold">
                      {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h3 class="text-lg font-medium text-gray-900">{user.firstName} {user.lastName}</h3>
                    <p class="text-sm text-gray-500">{user.email}</p>
                  </div>
                </div>
                
                <!-- Informations du compte -->
                <div class="border-t border-gray-200 pt-4 mt-4">
                  <dl class="space-y-3">
                    <div class="flex justify-between">
                      <dt class="text-sm text-gray-500">Type de compte</dt>
                      <dd class="text-sm font-medium text-gray-900">Créateur</dd>
                    </div>
                    <div class="flex justify-between">
                      <dt class="text-sm text-gray-500">Membre depuis</dt>
                      <dd class="text-sm font-medium text-gray-900">{formatDate(user.createdAt)}</dd>
                    </div>
                    <div class="flex justify-between">
                      <dt class="text-sm text-gray-500">Statut</dt>
                      <dd class="text-sm font-medium">
                        {#if user.isEmailVerified}
                          <span class="text-green-600">Vérifié</span>
                        {:else}
                          <span class="text-amber-600">Non vérifié</span>
                        {/if}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Liens rapides -->
          <div class="mt-8 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div class="p-6 border-b border-gray-200">
              <h2 class="text-xl font-semibold text-gray-900">Liens rapides</h2>
            </div>
            
            <div class="p-6">
              <div class="space-y-3">
                <a href="/creator/dashboard" class="flex items-center p-3 hover:bg-gray-50 rounded-xl transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                  <span class="text-gray-700">Dashboard</span>
                </a>
                <a href="/creator/products" class="flex items-center p-3 hover:bg-gray-50 rounded-xl transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  <span class="text-gray-700">Mes produits</span>
                </a>
                <a href="/creator/orders" class="flex items-center p-3 hover:bg-gray-50 rounded-xl transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  <span class="text-gray-700">Mes commandes</span>
                </a>
                <a href="/creator/subscription" class="flex items-center p-3 hover:bg-gray-50 rounded-xl transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span class="text-gray-700">Mon abonnement</span>
                </a>
              </div>
            </div>
          </div>
          
          <!-- Supprimer le compte -->
          <div class="mt-8">
            <Button variant="danger" fullWidth>
              Supprimer mon compte
            </Button>
            <p class="mt-2 text-xs text-gray-500 text-center">
              Cette action est irréversible et supprimera toutes vos données.
            </p>
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>
