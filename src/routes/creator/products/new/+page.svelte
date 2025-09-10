<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import Button from '../../../../ui/components/Button.svelte';
  import Input from '../../../../ui/components/Input.svelte';
  import Header from '../../../../ui/components/Header.svelte';
  
  // État du formulaire
  let loading = false;
  let error = '';
  let success = '';
  let categories: any[] = [];
  
  // Données du produit
  let productData = {
    name: '',
    description: '',
    price: 0,
    stock: 1,
    categoryId: '',
    images: [] as string[],
    isActive: true
  };
  
  // Images
  let imageInput: HTMLInputElement;
  let uploadingImage = false;
  
  // Charger les catégories
  onMount(async () => {
    // Simuler le chargement des catégories
    categories = [
      { id: '1', name: 'Vêtements > Hauts > T-shirt', type: 'vetements' },
      { id: '2', name: 'Vêtements > Hauts > Sweat', type: 'vetements' },
      { id: '3', name: 'Vêtements > Bas > Pantalon', type: 'vetements' },
      { id: '4', name: 'Accessoires > Casquette', type: 'accessoire' },
      { id: '5', name: 'Accessoires > Sac', type: 'accessoire' },
      { id: '6', name: 'Accessoires > Bijoux', type: 'accessoire' }
    ];
  });
  
  // Validation
  $: isValidForm = productData.name.trim() !== '' && 
                   productData.description.trim() !== '' && 
                   productData.price > 0 && 
                   productData.stock >= 0 && 
                   productData.categoryId !== '';
  
  // Gestion des images
  async function handleImageUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    
    if (!files || files.length === 0) return;
    
    uploadingImage = true;
    
    try {
      // Simuler l'upload d'image
      for (const file of files) {
        // TODO: Vraie logique d'upload vers un service de stockage
        const fakeUrl = URL.createObjectURL(file);
        productData.images = [...productData.images, fakeUrl];
      }
    } catch (err) {
      error = 'Erreur lors du téléchargement de l\'image';
    } finally {
      uploadingImage = false;
    }
  }
  
  function removeImage(index: number) {
    productData.images = productData.images.filter((_, i) => i !== index);
  }
  
  // Soumission du formulaire
  async function handleSubmit() {
    if (!isValidForm) {
      error = 'Veuillez remplir tous les champs obligatoires';
      return;
    }
    
    loading = true;
    error = '';
    
    try {
      // TODO: Appel API pour créer le produit
      const response = await fetch('/api/creator/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
      });
      
      if (response.ok) {
        success = 'Produit créé avec succès !';
        setTimeout(() => {
          goto('/creator/products');
        }, 2000);
      } else {
        const result = await response.json();
        error = result.error || 'Erreur lors de la création du produit';
      }
    } catch (err) {
      error = 'Erreur de connexion au serveur';
    } finally {
      loading = false;
    }
  }
  
  // Prévisualisation du prix formaté
  $: formattedPrice = new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(productData.price || 0);
</script>

<svelte:head>
  <title>Ajouter un produit | KPSULL</title>
</svelte:head>

<!-- Header -->
<Header user={{firstName: 'Jane', lastName: 'Smith', role: 'creator', email: 'jane@example.com'}} />

<div class="min-h-screen bg-gray-50">
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    
    <!-- En-tête -->
    <div class="mb-8">
      <div class="flex items-center space-x-4 mb-4">
        <Button variant="ghost" href="/creator/products">
          ← Retour aux produits
        </Button>
      </div>
      <h1 class="text-3xl font-bold text-gray-900 mb-2">Ajouter un nouveau produit</h1>
      <p class="text-gray-600">Créez une nouvelle création à vendre sur KPSULL</p>
    </div>
    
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
    
    <!-- Formulaire -->
    <form on:submit|preventDefault={handleSubmit} class="space-y-8">
      
      <!-- Informations de base -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h2 class="text-xl font-semibold text-gray-900 mb-6">Informations de base</h2>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <!-- Nom du produit -->
          <div class="lg:col-span-2">
            <Input
              type="text"
              label="Nom du produit"
              placeholder="Ex: T-shirt artisanal en coton bio"
              bind:value={productData.name}
              required
              hint="Nom unique et descriptif de votre création"
            />
          </div>
          
          <!-- Description -->
          <div class="lg:col-span-2">
            <label class="block text-sm font-medium text-gray-900 mb-2">
              Description
              <span class="text-red-500 ml-1">*</span>
            </label>
            <textarea
              bind:value={productData.description}
              placeholder="Décrivez votre création, les matériaux utilisés, les techniques..."
              rows="4"
              required
              class="block w-full px-4 py-3 text-base border border-gray-300 rounded-2xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#ea580c] focus:border-transparent resize-none"
            ></textarea>
            <p class="mt-2 text-sm text-gray-500">
              Une description détaillée aide les clients à mieux comprendre votre produit
            </p>
          </div>
          
          <!-- Prix -->
          <div>
            <Input
              type="number"
              label="Prix"
              placeholder="0"
              bind:value={productData.price}
              min="0"
              step="0.01"
              required
              icon="💰"
              hint="Prix de vente en euros"
            />
            {#if productData.price > 0}
              <div class="mt-2 p-3 bg-gray-50 rounded-lg">
                <div class="text-sm space-y-1">
                  <div class="flex justify-between">
                    <span class="text-gray-600">Prix de vente :</span>
                    <span class="font-medium">{formattedPrice}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600">Commission KPSULL (5%) :</span>
                    <span class="text-red-600">-{new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(productData.price * 0.05)}</span>
                  </div>
                  <div class="flex justify-between font-semibold text-green-600 border-t border-gray-200 pt-1">
                    <span>Vous recevrez :</span>
                    <span>{new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(productData.price * 0.95)}</span>
                  </div>
                </div>
              </div>
            {/if}
          </div>
          
          <!-- Stock -->
          <div>
            <Input
              type="number"
              label="Quantité en stock"
              placeholder="1"
              bind:value={productData.stock}
              min="0"
              required
              icon="📦"
              hint="Nombre d'articles disponibles"
            />
          </div>
          
          <!-- Catégorie -->
          <div class="lg:col-span-2">
            <label class="block text-sm font-medium text-gray-900 mb-2">
              Catégorie
              <span class="text-red-500 ml-1">*</span>
            </label>
            <select
              bind:value={productData.categoryId}
              required
              class="block w-full px-4 py-3 text-base border border-gray-300 rounded-2xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
            >
              <option value="">Choisir une catégorie</option>
              {#each categories as category}
                <option value={category.id}>{category.name}</option>
              {/each}
            </select>
          </div>
        </div>
      </div>
      
      <!-- Images -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h2 class="text-xl font-semibold text-gray-900 mb-6">Images du produit</h2>
        
        <!-- Zone d'upload -->
        <div class="mb-6">
          <input
            type="file"
            accept="image/*"
            multiple
            bind:this={imageInput}
            on:change={handleImageUpload}
            class="hidden"
          />
          
          <button
            type="button"
            on:click={() => imageInput?.click()}
            disabled={uploadingImage}
            class="w-full p-8 border-2 border-dashed border-gray-300 rounded-2xl hover:border-[#ea580c] transition-colors disabled:opacity-50"
          >
            <div class="text-center">
              <div class="text-4xl mb-4">📷</div>
              <h3 class="text-lg font-medium text-gray-900 mb-2">
                {uploadingImage ? 'Téléchargement...' : 'Ajouter des images'}
              </h3>
              <p class="text-gray-600">
                Cliquez pour sélectionner ou glissez-déposez vos images
              </p>
              <p class="text-sm text-gray-500 mt-2">
                PNG, JPG, WEBP jusqu'à 10MB par image
              </p>
            </div>
          </button>
        </div>
        
        <!-- Aperçu des images -->
        {#if productData.images.length > 0}
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {#each productData.images as image, index}
              <div class="relative group">
                <img
                  src={image}
                  alt="Aperçu {index + 1}"
                  class="w-full h-32 object-cover rounded-xl border border-gray-200"
                />
                <button
                  type="button"
                  on:click={() => removeImage(index)}
                  class="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-sm opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ✕
                </button>
                {#if index === 0}
                  <div class="absolute bottom-2 left-2">
                    <span class="px-2 py-1 bg-[#ea580c] text-white text-xs rounded-full">
                      Principal
                    </span>
                  </div>
                {/if}
              </div>
            {/each}
          </div>
          <p class="text-sm text-gray-500 mt-4">
            La première image sera utilisée comme image principale du produit
          </p>
        {/if}
      </div>
      
      <!-- Paramètres -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h2 class="text-xl font-semibold text-gray-900 mb-6">Paramètres</h2>
        
        <div class="space-y-4">
          <!-- Statut -->
          <div class="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <h3 class="font-medium text-gray-900">Publier immédiatement</h3>
              <p class="text-sm text-gray-600">Le produit sera visible sur la marketplace</p>
            </div>
            <label class="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                bind:checked={productData.isActive}
                class="sr-only peer"
              />
              <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#ea580c]/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#ea580c]"></div>
            </label>
          </div>
        </div>
      </div>
      
      <!-- Actions -->
      <div class="flex flex-col sm:flex-row gap-4 pt-6">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          {loading}
          disabled={!isValidForm}
          fullWidth
        >
          {#if loading}
            Création en cours...
          {:else}
            Créer le produit
          {/if}
        </Button>
        
        <Button
          type="button"
          variant="ghost"
          size="lg"
          href="/creator/products"
          fullWidth
        >
          Annuler
        </Button>
      </div>
    </form>
  </div>
</div>
