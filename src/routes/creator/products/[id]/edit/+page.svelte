<script lang="ts">
  import { goto, invalidateAll } from '$app/navigation';

  // Données du serveur
  export let data;

  // État du formulaire
  let formData = {
    name: data.product.name || '',
    description: data.product.description || '',
    price: data.product.price || 0,
    stock: data.product.stock || 0,
    categoryId: data.product.categoryId || '',
    images: data.product.images || [],
    isActive: data.product.isActive || false
  };

  // État de la page
  let loading = false;
  let error: string | null = null;
  let success: string | null = null;

  // Fonction pour formater le prix
  function formatPrice(value: string): number {
    const cleanValue = value.replace(/[^\d.,]/g, '');
    const normalizedValue = cleanValue.replace(',', '.');
    return parseFloat(normalizedValue) || 0;
  }

  // Fonction pour gérer le changement de prix
  function handlePriceChange(event: Event) {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const numericValue = formatPrice(value);
    formData.price = numericValue;
    target.value = numericValue > 0 ? numericValue.toString() : '';
  }

  // Fonction pour ajouter une image
  function addImage() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    
    input.onchange = (event) => {
      const files = (event.target as HTMLInputElement).files;
      if (files) {
        Array.from(files).forEach(file => {
          if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
              const result = e.target?.result as string;
              if (result) {
                formData.images = [...formData.images, result];
              }
            };
            reader.readAsDataURL(file);
          }
        });
      }
    };
    
    input.click();
  }

  // Fonction pour supprimer une image
  function removeImage(index: number) {
    formData.images = formData.images.filter((_, i) => i !== index);
  }

  // Fonction pour réorganiser les images
  function moveImage(fromIndex: number, toIndex: number) {
    const images = [...formData.images];
    const [movedImage] = images.splice(fromIndex, 1);
    images.splice(toIndex, 0, movedImage);
    formData.images = images;
  }

  // Fonction pour mettre à jour le produit
  async function handleSubmit() {
    loading = true;
    error = null;
    success = null;

    try {
      const response = await fetch(`/api/creator/products/${data.product.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok) {
        success = 'Produit mis à jour avec succès !';
        // Rafraîchir les données
        await invalidateAll();
        // Rediriger vers la liste des produits après 2 secondes
        setTimeout(() => {
          goto('/creator/products');
        }, 2000);
      } else {
        error = result.error || 'Erreur lors de la mise à jour du produit';
      }
    } catch (err) {
      error = 'Erreur de connexion au serveur';
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head>
  <title>Modifier {data.product.name} | KPSULL</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    
    <!-- En-tête de la page -->
    <div class="mb-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 mb-2">Modifier le produit</h1>
          <p class="text-gray-600">Modifiez les informations de votre produit</p>
        </div>
        <a href="/creator/products" class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ea580c]">
          ← Retour à la liste
        </a>
      </div>
    </div>

    <!-- Messages de notification -->
    {#if error}
      <div class="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
        <div class="flex">
          <div class="flex-shrink-0">
            <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
            </svg>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-red-800">Erreur</h3>
            <div class="mt-2 text-sm text-red-700">{error}</div>
          </div>
        </div>
      </div>
    {/if}

    {#if success}
      <div class="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
        <div class="flex">
          <div class="flex-shrink-0">
            <svg class="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
            </svg>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-green-800">Succès</h3>
            <div class="mt-2 text-sm text-green-700">{success}</div>
          </div>
        </div>
      </div>
    {/if}

    <!-- Formulaire -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
      <form on:submit|preventDefault={handleSubmit}>
        
        <!-- Informations de base -->
        <div class="mb-8">
          <h2 class="text-xl font-semibold text-gray-900 mb-6">Informations de base</h2>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Nom du produit -->
            <div class="md:col-span-2">
              <label for="name" class="block text-sm font-medium text-gray-700 mb-2">
                Nom du produit *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                bind:value={formData.name}
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
                placeholder="Ex: T-shirt en coton bio"
                required
              />
            </div>

            <!-- Description -->
            <div class="md:col-span-2">
              <label for="description" class="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                bind:value={formData.description}
                rows="4"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-transparent resize-none"
                placeholder="Décrivez votre produit en détail..."
                required
              ></textarea>
            </div>

            <!-- Prix -->
            <div>
              <label for="price" class="block text-sm font-medium text-gray-700 mb-2">
                Prix (€) *
              </label>
              <input
                type="text"
                id="price"
                name="price"
                value={formData.price > 0 ? formData.price.toString() : ''}
                on:input={handlePriceChange}
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
                placeholder="0.00"
                required
              />
            </div>

            <!-- Stock -->
            <div>
              <label for="stock" class="block text-sm font-medium text-gray-700 mb-2">
                Stock disponible
              </label>
              <input
                type="number"
                id="stock"
                name="stock"
                bind:value={formData.stock}
                min="0"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
                placeholder="0"
              />
            </div>
          </div>
        </div>

        <!-- Catégorie -->
        <div class="mb-8">
          <h2 class="text-xl font-semibold text-gray-900 mb-6">Catégorie</h2>
          
          <div>
            <label for="category" class="block text-sm font-medium text-gray-700 mb-2">
              Catégorie *
            </label>
            <select
              id="category"
              name="categoryId"
              bind:value={formData.categoryId}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
              required
            >
              <option value="">Sélectionner une catégorie</option>
              {#each data.categories as category}
                <option value={category.id}>
                  {category.name}
                </option>
                {#each category.children as subcategory}
                  <option value={subcategory.id}>
                    &nbsp;&nbsp;{subcategory.name}
                  </option>
                {/each}
              {/each}
            </select>
          </div>
        </div>

        <!-- Images -->
        <div class="mb-8">
          <h2 class="text-xl font-semibold text-gray-900 mb-6">Images</h2>
          
          <div class="space-y-4">
            {#each formData.images as image, index}
              <div class="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                <img src={image} alt="" class="w-16 h-16 object-cover rounded-lg" />
                <div class="flex-1">
                  <p class="text-sm text-gray-600 truncate">
                    {#if image.startsWith('data:')}
                      Image uploadée
                    {:else}
                      {image}
                    {/if}
                  </p>
                </div>
                <div class="flex space-x-2">
                  {#if index > 0}
                    <button
                      type="button"
                      on:click={() => moveImage(index, index - 1)}
                      class="p-2 text-gray-400 hover:text-gray-600"
                      title="Déplacer vers le haut"
                      aria-label="Déplacer vers le haut"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
                      </svg>
                    </button>
                  {/if}
                  {#if index < formData.images.length - 1}
                    <button
                      type="button"
                      on:click={() => moveImage(index, index + 1)}
                      class="p-2 text-gray-400 hover:text-gray-600"
                      title="Déplacer vers le bas"
                      aria-label="Déplacer vers le bas"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  {/if}
                  <button
                    type="button"
                    on:click={() => removeImage(index)}
                    class="p-2 text-red-400 hover:text-red-600"
                    title="Supprimer l'image"
                    aria-label="Supprimer l'image"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            {/each}
            
            <button
              type="button"
              on:click={addImage}
              class="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-[#ea580c] hover:text-[#ea580c] transition-colors"
            >
              <div class="flex items-center justify-center space-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
                <span>Ajouter des images</span>
              </div>
            </button>
          </div>
        </div>

        <!-- Statut de publication -->
        <div class="mb-8">
          <h2 class="text-xl font-semibold text-gray-900 mb-6">Publication</h2>
          
          <div class="flex items-center space-x-3">
            <input
              type="checkbox"
              id="isActive"
              name="isActive"
              bind:checked={formData.isActive}
              class="h-4 w-4 text-[#ea580c] focus:ring-[#ea580c] border-gray-300 rounded"
            />
            <label for="isActive" class="text-sm font-medium text-gray-700">
              Publier ce produit
            </label>
          </div>
        </div>

        <!-- Boutons d'action -->
        <div class="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
          <a href="/creator/products" class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ea580c]">
            Annuler
          </a>
          <button
            type="submit"
            disabled={loading}
            class="inline-flex items-center px-6 py-3 border border-transparent rounded-lg text-white bg-[#ea580c] hover:bg-[#dc2626] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ea580c] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {#if loading}
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            {/if}
            {loading ? 'Mise à jour...' : 'Mettre à jour le produit'}
          </button>
        </div>
      </form>
    </div>
  </div>
</div>