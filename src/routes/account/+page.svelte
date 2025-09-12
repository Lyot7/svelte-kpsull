<script lang="ts">
  import Button from '../../ui/components/Button.svelte';
  import Input from '../../ui/components/Input.svelte';
  import { type User } from '../../domain/entities/user';
  import { invalidateAll } from '$app/navigation';
  
  // Données du serveur
  export let data;
  
  // État de la page
  let user: User = {
    ...data.user,
    phone: data.user.phone || undefined,
    avatar: data.user.avatar || undefined,
    updatedAt: data.user.updatedAt || new Date()
  };
  let loading = false;
  let savingProfile = false;
  let savingPassword = false;
  let uploadingAvatar = false;
  let error: string | null = null;
  let successMessage: string | null = null;
  
  // Gestion de l'avatar
  let avatarFile: File | null = null;
  let avatarPreview: string | null = null;
  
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
  
  // Gestion de l'avatar
  function handleAvatarChange(event: Event) {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    
    if (file) {
      // Vérifier la taille du fichier (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showError('Le fichier est trop volumineux. Taille maximale : 5MB');
        return;
      }
      
      // Vérifier le type de fichier
      if (!file.type.startsWith('image/')) {
        showError('Veuillez sélectionner un fichier image');
        return;
      }
      
      avatarFile = file;
      
      // Créer un aperçu
      const reader = new FileReader();
      reader.onload = (e) => {
        avatarPreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }
  
  async function uploadAvatar() {
    if (!avatarFile) return;
    
    uploadingAvatar = true;
    error = null;
    successMessage = null;
    
    try {
      // Convertir le fichier en base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(avatarFile!);
      });
      
      const base64 = await base64Promise;
      
      const response = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          avatar: base64
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la mise à jour de la photo de profil');
      }
      
      const updatedUser = await response.json();
      
      // Mettre à jour l'utilisateur localement
      user = updatedUser;
      
      showSuccess("Votre photo de profil a été mise à jour avec succès.");
      
      // Rafraîchir les données et forcer le rechargement du header
      await invalidateAll();
      
      // Forcer le rechargement de la page pour mettre à jour le header
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      
      // Réinitialiser les variables d'avatar
      avatarFile = null;
      avatarPreview = null;
      
    } catch (err) {
      console.error('Erreur lors de la mise à jour de la photo de profil:', err);
      showError(err instanceof Error ? err.message : "Une erreur est survenue lors de la mise à jour de votre photo de profil.");
    } finally {
      uploadingAvatar = false;
    }
  }
  
  function removeAvatar() {
    avatarFile = null;
    avatarPreview = null;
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
  <title>Mon Compte | KPSULL</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    
    <!-- En-tête -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Mon Compte</h1>
      <p class="mt-2 text-gray-600">Gérez vos informations personnelles et vos préférences.</p>
    </div>
    
    <!-- Messages de succès/erreur -->
    {#if successMessage}
      <div class="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
        <p class="text-green-800">{successMessage}</p>
      </div>
    {/if}
    
    {#if error}
      <div class="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
        <p class="text-red-800">{error}</p>
      </div>
    {/if}
    
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      <!-- Navigation latérale -->
      <div class="lg:col-span-1">
        <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Navigation</h2>
          <nav class="space-y-2">
            <a href="/account" class="flex items-center p-3 bg-[#ea580c] text-white rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span>Mon compte</span>
            </a>
            <a href="/orders" class="flex items-center p-3 hover:bg-gray-50 rounded-xl transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <span class="text-gray-700">Mes commandes</span>
            </a>
          </nav>
        </div>
      </div>
      
      <!-- Contenu principal -->
      <div class="lg:col-span-2 space-y-8">
        
        <!-- Photo de profil -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-200">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-xl font-semibold text-gray-900">Photo de profil</h2>
            <p class="text-sm text-gray-600 mt-1">Modifiez votre photo de profil</p>
          </div>
          
          <div class="p-6">
            <div class="flex items-center space-x-6">
              <!-- Aperçu de l'avatar -->
              <div class="flex-shrink-0">
                <div class="w-20 h-20 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
                  {#if avatarPreview}
                    <img src={avatarPreview} alt="Aperçu de la photo de profil" class="w-full h-full object-cover" />
                  {:else if user.avatar}
                    <img src={user.avatar} alt="Photo de profil de {user.firstName} {user.lastName}" class="w-full h-full object-cover" />
                  {:else}
                    <div class="w-full h-full flex items-center justify-center text-gray-400 text-2xl font-medium">
                      {user.firstName[0]}{user.lastName[0]}
                    </div>
                  {/if}
                </div>
              </div>
              
              <!-- Contrôles d'upload -->
              <div class="flex-1">
                <div class="space-y-4">
                  <!-- Input file caché -->
                  <input
                    type="file"
                    id="avatar-upload"
                    accept="image/*"
                    on:change={handleAvatarChange}
                    class="hidden"
                  />
                  
                  <!-- Boutons -->
                  <div class="flex space-x-3">
                    <label
                      for="avatar-upload"
                      class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ea580c] cursor-pointer"
                    >
                      <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Choisir une photo
                    </label>
                    
                    {#if avatarFile}
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        on:click={uploadAvatar}
                        disabled={uploadingAvatar}
                      >
                        {uploadingAvatar ? 'Upload...' : 'Mettre à jour'}
                      </Button>
                      
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        on:click={removeAvatar}
                      >
                        Annuler
                      </Button>
                    {/if}
                  </div>
                  
                  <!-- Informations -->
                  <p class="text-xs text-gray-500">
                    Formats acceptés : JPG, PNG, GIF. Taille maximale : 5MB.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Informations du compte -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-200">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-xl font-semibold text-gray-900">Informations du compte</h2>
            <p class="text-sm text-gray-600 mt-1">Gérez vos informations personnelles</p>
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
                  type="submit" 
                  variant="primary" 
                  disabled={savingProfile}
                >
                  {savingProfile ? 'Sauvegarde...' : 'Sauvegarder'}
                </Button>
              </div>
            </form>
          </div>
        </div>
        
        <!-- Mot de passe -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-200">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-xl font-semibold text-gray-900">Mot de passe</h2>
            <p class="text-sm text-gray-600 mt-1">Modifiez votre mot de passe</p>
          </div>
          
          <div class="p-6">
            <form on:submit|preventDefault={updatePassword} class="space-y-6">
              <!-- Mot de passe actuel -->
              <Input 
                label="Mot de passe actuel" 
                name="currentPassword" 
                type="password" 
                bind:value={formData.currentPassword}
                error={formErrors.currentPassword}
                required
              />
              
              <!-- Nouveau mot de passe -->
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
                  type="submit" 
                  variant="primary" 
                  disabled={savingPassword}
                >
                  {savingPassword ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
                </Button>
              </div>
            </form>
          </div>
        </div>
        
        <!-- Informations du compte -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-200">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-xl font-semibold text-gray-900">Informations du compte</h2>
            <p class="text-sm text-gray-600 mt-1">Détails de votre compte</p>
          </div>
          
          <div class="p-6">
            <dl class="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <dt class="text-sm font-medium text-gray-500">Membre depuis</dt>
                <dd class="mt-1 text-sm text-gray-900">{formatDate(new Date(user.createdAt))}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">Email vérifié</dt>
                <dd class="mt-1 text-sm text-gray-900">
                  {#if user.isEmailVerified}
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Vérifié
                    </span>
                  {:else}
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      Non vérifié
                    </span>
                  {/if}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
