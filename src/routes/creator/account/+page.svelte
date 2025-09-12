<script lang="ts">
  import { onMount } from 'svelte';
  import { goto, invalidateAll } from '$app/navigation';
  import Button from '../../../ui/components/Button.svelte';
  import Input from '../../../ui/components/Input.svelte';
  import Alert from '../../../ui/components/Alert.svelte';

  // Données du serveur
  export let data;

  // État du formulaire
  let formData = {
    firstName: data.user.firstName || '',
    lastName: data.user.lastName || '',
    email: data.user.email || '',
    phone: data.user.phone || '',
    avatar: data.user.avatar || ''
  };

  // État de la page
  let loading = false;
  let error: string | null = null;
  let success: string | null = null;
  let avatarPreview: string | null = null;

  // Fonction pour gérer l'upload d'avatar
  function handleAvatarUpload(event: Event) {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (result) {
          avatarPreview = result;
          formData.avatar = result; // Stocker en base64 pour l'instant
        }
      };
      reader.readAsDataURL(file);
    }
  }

  // Fonction pour supprimer l'avatar
  function removeAvatar() {
    formData.avatar = '';
    avatarPreview = null;
  }

  // Fonction pour mettre à jour le profil
  async function handleSubmit() {
    loading = true;
    error = null;
    success = null;

    try {
      const response = await fetch('/api/creator/account', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok) {
        success = 'Profil mis à jour avec succès !';
        // Rafraîchir les données
        await invalidateAll();
      } else {
        error = result.error || 'Erreur lors de la mise à jour du profil';
      }
    } catch (err) {
      error = 'Erreur de connexion au serveur';
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head>
  <title>Mon Profil | KPSULL</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    
    <!-- En-tête de la page -->
    <div class="mb-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 mb-2">Mon Profil</h1>
          <p class="text-gray-600">Gérez vos informations personnelles</p>
        </div>
        <Button variant="ghost" href="/creator/dashboard">
          ← Retour au tableau de bord
        </Button>
      </div>
    </div>

    <!-- Messages de notification -->
    {#if error}
      <div class="mb-6">
        <Alert type="error" title="Erreur" message={error} />
      </div>
    {/if}

    {#if success}
      <div class="mb-6">
        <Alert type="success" title="Succès" message={success} />
      </div>
    {/if}

    <!-- Formulaire -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
      <form on:submit|preventDefault={handleSubmit}>
        
        <!-- Avatar -->
        <div class="mb-8">
          <h2 class="text-xl font-semibold text-gray-900 mb-6">Photo de profil</h2>
          
          <div class="flex items-center space-x-6">
            <!-- Aperçu de l'avatar -->
            <div class="w-24 h-24 bg-gray-100 rounded-full overflow-hidden flex-shrink-0 border-2 border-gray-200">
              {#if avatarPreview || formData.avatar}
                <img 
                  src={avatarPreview || formData.avatar} 
                  alt="Avatar"
                  class="w-full h-full object-cover"
                />
              {:else}
                <div class="w-full h-full flex items-center justify-center text-gray-400 bg-gradient-to-br from-[#ea580c] to-orange-600">
                  <span class="text-white text-2xl font-medium">
                    {formData.firstName?.[0]}{formData.lastName?.[0]}
                  </span>
                </div>
              {/if}
            </div>
            
            <!-- Boutons d'action -->
            <div class="flex flex-col space-y-3">
              <label for="avatar-upload" class="cursor-pointer">
                <div class="flex items-center px-4 py-2 bg-[#ea580c] text-white rounded-lg hover:bg-orange-600 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Choisir une photo
                </div>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  on:change={handleAvatarUpload}
                  class="hidden"
                />
              </label>
              
              {#if formData.avatar || avatarPreview}
                <button
                  type="button"
                  on:click={removeAvatar}
                  class="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Supprimer
                </button>
              {/if}
            </div>
          </div>
          
          <p class="text-sm text-gray-500 mt-4">
            Recommandé : image carrée de 400x400px minimum. Formats acceptés : JPG, PNG, WebP.
          </p>
        </div>

        <!-- Informations personnelles -->
        <div class="mb-8">
          <h2 class="text-xl font-semibold text-gray-900 mb-6">Informations personnelles</h2>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Prénom -->
            <Input
              label="Prénom *"
              name="firstName"
              bind:value={formData.firstName}
              placeholder="Votre prénom"
              required
            />

            <!-- Nom -->
            <Input
              label="Nom *"
              name="lastName"
              bind:value={formData.lastName}
              placeholder="Votre nom"
              required
            />

            <!-- Email -->
            <Input
              label="Email *"
              name="email"
              type="email"
              bind:value={formData.email}
              placeholder="votre@email.com"
              required
              disabled
            />

            <!-- Téléphone -->
            <Input
              label="Téléphone"
              name="phone"
              bind:value={formData.phone}
              placeholder="+33 6 12 34 56 78"
            />
          </div>
        </div>

        <!-- Boutons d'action -->
        <div class="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
          <Button variant="ghost" href="/creator/dashboard">
            Annuler
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={loading}
            loading={loading}
          >
            {loading ? 'Mise à jour...' : 'Mettre à jour le profil'}
          </Button>
        </div>
      </form>
    </div>
  </div>
</div>