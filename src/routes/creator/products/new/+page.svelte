<script lang="ts">
  import { goto } from '$app/navigation';
  import Button from '../../../../ui/components/Button.svelte';
  import Input from '../../../../ui/components/Input.svelte';
  import ImageWithFallback from '../../../../ui/components/ImageWithFallback.svelte';
  
  // Props
  export let data;
  
  // État du formulaire
  let loading = false;
  let error = '';
  let success = '';
  let categories = data.categories;
  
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
  
  // Les catégories sont chargées via data.categories du serveur
  
  // Validation
  $: isValidForm = productData.name.trim() !== '' && 
                   productData.name.length >= 3 && 
                   productData.name.length <= 100 &&
                   productData.description.trim() !== '' && 
                   productData.description.length >= 10 &&
                   productData.description.length <= 2000 &&
                   productData.price >= 0.01 && 
                   productData.price <= 9999.99 &&
                   productData.stock >= 0 && 
                   productData.stock <= 9999 &&
                   productData.categoryId !== '';
  
  // Fonction pour normaliser le prix (virgule -> point)
  function normalizePrice(value: string | number): number {
    if (typeof value === 'string') {
      // Remplacer les virgules par des points pour la compatibilité européenne
      const normalizedValue = value.replace(',', '.');
      const parsed = parseFloat(normalizedValue);
      return isNaN(parsed) ? 0 : parsed;
    }
    return value;
  }
  
  // Gestion du changement de prix avec normalisation
  function handlePriceChange(event: Event) {
    const target = event.target as HTMLInputElement;
    const normalizedValue = normalizePrice(target.value);
    productData.price = normalizedValue;
    
    // Mettre à jour l'affichage du champ avec le format normalisé
    if (typeof target.value === 'string' && target.value.includes(',')) {
      target.value = target.value.replace(',', '.');
    }
  }
  
  // Gestion de la saisie en temps réel pour remplacer les virgules par des points
  function handlePriceInput(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.value.includes(',')) {
      target.value = target.value.replace(',', '.');
    }
  }
  
  // Messages d'erreur de validation
  $: nameError = productData.name && (productData.name.length < 3 || productData.name.length > 100) 
    ? 'Le nom doit contenir entre 3 et 100 caractères' : '';
  
  $: descriptionError = productData.description && (productData.description.length < 10 || productData.description.length > 2000)
    ? 'La description doit contenir entre 10 et 2000 caractères' : '';
  
  $: priceError = productData.price && (productData.price < 0.01 || productData.price > 9999.99)
    ? 'Le prix doit être entre 0,01€ et 9999,99€' : '';
  
  $: stockError = productData.stock && (productData.stock < 0 || productData.stock > 9999)
    ? 'Le stock doit être entre 0 et 9999' : '';
  
  // Gestion des images
  async function handleImageUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    
    if (!files || files.length === 0) return;
    
    uploadingImage = true;
    error = '';
    
    try {
      // Uploader chaque image vers le serveur
      for (const file of files) {
        const formData = new FormData();
        formData.append('image', file);
        
        const response = await fetch('/api/upload/image', {
          method: 'POST',
          body: formData
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Erreur lors de l\'upload');
        }
        
        const result = await response.json();
        productData.images = [...productData.images, result.imageUrl];
      }
    } catch (err) {
      error = err instanceof Error ? err.message : 'Erreur lors du téléchargement de l\'image';
    } finally {
      uploadingImage = false;
      // Réinitialiser l'input file
      if (input) input.value = '';
    }
  }
  
  async function removeImage(index: number) {
    const imageToRemove = productData.images[index];
    
    // Supprimer l'image de la liste
    productData.images = productData.images.filter((_, i) => i !== index);
    
    // Supprimer le fichier du serveur
    try {
      await fetch('/api/upload/image/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: imageToRemove })
      });
    } catch (err) {
      console.error('Erreur lors de la suppression du fichier:', err);
      // Ne pas bloquer l'interface si la suppression échoue
    }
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
        const result = await response.json();
        if (result.subscriptionInfo && !result.subscriptionInfo.canPublish) {
          success = result.subscriptionInfo.message || 'Produit créé mais non publié. Un abonnement actif est requis pour publier vos produits.';
        } else {
          success = 'Produit créé et publié avec succès !';
        }
        setTimeout(() => {
          goto('/creator/products');
        }, 3000);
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

<!-- Le Header est maintenant dans le layout principal -->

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
    <form on:submit|preventDefault={handleSubmit} class="space-y-8" novalidate>
      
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
              error={nameError}
              hint="Nom unique et descriptif de votre création (3-100 caractères, lettres, chiffres, espaces, tirets et apostrophes)"
            />
          </div>
          
          <!-- Description -->
          <div class="lg:col-span-2">
            <label for="description" class="block text-sm font-medium text-gray-900 mb-2">
              Description
              <span class="text-red-500 ml-1">*</span>
            </label>
            <textarea
              id="description"
              bind:value={productData.description}
              placeholder="Décrivez votre création, les matériaux utilisés, les techniques..."
              rows="4"
              required
              minlength="10"
              maxlength="2000"
              class="block w-full px-4 py-3 text-base border rounded-2xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#ea580c] focus:border-transparent resize-none {descriptionError ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-gray-300'}"
            ></textarea>
            {#if descriptionError}
              <p class="mt-2 text-sm text-red-600 flex items-center space-x-2">
                <span>⚠️</span>
                <span>{descriptionError}</span>
              </p>
            {:else}
              <p class="mt-2 text-sm text-gray-500">
                Une description détaillée aide les clients à mieux comprendre votre produit (10-2000 caractères)
              </p>
            {/if}
          </div>
          
          <!-- Prix -->
          <div>
            <Input
              type="text"
              label="Prix"
              placeholder="0,00 ou 0.00"
              bind:value={productData.price}
              required
              icon="💰"
              error={priceError}
              hint="Prix de vente en euros (0,01€ à 9999,99€) - utilisez virgule ou point"
              on:input={handlePriceInput}
              on:change={handlePriceChange}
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
              max="9999"
              step="1"
              required
              icon="📦"
              error={stockError}
              hint="Nombre d'articles disponibles (0 à 9999)"
            />
          </div>
          
          <!-- Catégorie -->
          <div class="lg:col-span-2">
            <label for="category" class="block text-sm font-medium text-gray-900 mb-2">
              Catégorie
              <span class="text-red-500 ml-1">*</span>
            </label>
            <select
              id="category"
              bind:value={productData.categoryId}
              required
              class="block w-full px-4 py-3 text-base border border-gray-300 rounded-2xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
            >
              <option value="">Choisir une catégorie</option>
              {#each categories as category}
                {#if !category.parentId}
                  <!-- Catégorie principale -->
                  <optgroup label={category.name}>
                    {#each categories.filter(sub => sub.parentId === category.id) as subCategory}
                      <option value={subCategory.id} class="pl-4">{subCategory.name}</option>
                    {/each}
                  </optgroup>
                {/if}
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
                JPEG, PNG, GIF, WEBP, SVG, BMP jusqu'à 10MB par image
              </p>
            </div>
          </button>
        </div>
        
        <!-- Aperçu des images -->
        {#if productData.images.length > 0}
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {#each productData.images as image, index}
              <div class="relative group">
                <ImageWithFallback
                  src={image}
                  alt="Aperçu {index + 1}"
                  className="w-full h-32 object-cover rounded-xl border border-gray-200"
                  fallbackText="Erreur"
                  fallbackIconSize="h-8 w-8"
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
