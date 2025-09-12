<script lang="ts">
  import { onMount } from 'svelte';
  import Button from '../../../ui/components/Button.svelte';
  import Badge from '../../../ui/components/Badge.svelte';
  import Modal from '../../../ui/components/Modal.svelte';
  import Alert from '../../../ui/components/Alert.svelte';
  import { enhance } from '$app/forms';
  import { invalidateAll } from '$app/navigation';
  
  // Données du serveur
  export let data;
  
  // État des produits
  let products = data.products || [];
  let loading = false;
  let showDeleteModal = false;
  let productToDelete: any = null;
  let errorMessage = '';
  let successMessage = '';
  
  // Filtres
  let statusFilter = 'all'; // all, active, inactive
  let searchQuery = '';
  
  // Filtrer les produits
  $: filteredProducts = products.filter(product => {
    // Filtre par statut
    if (statusFilter === 'active' && !product.isActive) return false;
    if (statusFilter === 'inactive' && product.isActive) return false;
    
    // Filtre par recherche
    if (searchQuery && !product.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    return true;
  });
  
  // Formatage monétaire
  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  }
  
  // Formatage date
  function formatDate(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  }
  
  // Fonctions pour afficher/masquer les messages
  function showSuccess(message: string) {
    successMessage = message;
    setTimeout(() => {
      successMessage = '';
    }, 5000);
  }
  
  function showError(message: string) {
    errorMessage = message;
    setTimeout(() => {
      errorMessage = '';
    }, 5000);
  }

  // Actions produits
  function confirmDelete(product: any) {
    productToDelete = product;
    showDeleteModal = true;
  }
  
  async function deleteProduct() {
    if (productToDelete) {
      loading = true;
      try {
        const response = await fetch(`/api/products/${productToDelete.id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Erreur lors de la suppression du produit');
        }
        
        // Mettre à jour l'interface utilisateur
        products = products.filter(p => p.id !== productToDelete.id);
        showSuccess(`Le produit "${productToDelete.name}" a été supprimé avec succès`);
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        showError(error instanceof Error ? error.message : 'Erreur lors de la suppression du produit');
      } finally {
        showDeleteModal = false;
        productToDelete = null;
        loading = false;
      }
    }
  }
  
  async function toggleStatus(product: any) {
    // Si on essaie de publier et qu'on n'a pas d'abonnement, afficher un message
    if (!product.isActive && !data.subscriptionAccess.canPublishProducts) {
      showError('Vous devez souscrire à un abonnement pour publier vos articles. Gérer mon abonnement');
      return;
    }

    loading = true;
    try {
      const response = await fetch(`/api/creator/products/${product.id}/publish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          isActive: !product.isActive
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.subscriptionStatus) {
          showError('Vous devez souscrire à un abonnement pour publier vos articles. Gérer mon abonnement');
        } else {
          throw new Error(errorData.error || 'Erreur lors du changement de statut');
        }
        return;
      }
      
      const result = await response.json();
      
      // Mettre à jour l'interface utilisateur
      const index = products.findIndex(p => p.id === product.id);
      if (index !== -1) {
        products[index] = { ...products[index], isActive: result.isActive };
        products = [...products]; // Déclencher la réactivité
        
        showSuccess(result.message || `Le produit "${product.name}" a été ${result.isActive ? 'publié' : 'retiré de la vente'}`);
      }
    } catch (error) {
      console.error('Erreur lors du changement de statut:', error);
      showError(error instanceof Error ? error.message : 'Erreur lors du changement de statut');
    } finally {
      loading = false;
    }
  }
  
  async function duplicateProduct(product: any) {
    loading = true;
    try {
      const response = await fetch(`/api/products/${product.id}/duplicate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la duplication');
      }
      
      const newProduct = await response.json();
      
      // Ajouter le nouveau produit à la liste
      products = [newProduct, ...products];
      showSuccess(`Le produit "${product.name}" a été dupliqué avec succès`);
      
    } catch (error) {
      console.error('Erreur lors de la duplication:', error);
      showError(error instanceof Error ? error.message : 'Erreur lors de la duplication du produit');
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head>
  <title>Mes Produits | KPSULL</title>
</svelte:head>

<!-- Le Header est maintenant dans le layout principal -->

<div class="min-h-screen bg-gray-50">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    
    <!-- En-tête -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Mes Produits</h1>
        <p class="text-gray-600">Gérez votre catalogue de créations</p>
      </div>
      <Button 
        variant="primary" 
        href={data.subscriptionAccess.canCreateProducts ? "/creator/products/new" : undefined}
        disabled={!data.subscriptionAccess.canCreateProducts}
      >
        <div class="flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Ajouter un produit
        </div>
      </Button>
    </div>

    <!-- Alerte d'abonnement -->
    {#if !data.subscriptionAccess.canCreateProducts}
      <div class="mb-6">
        <Alert 
          type="warning" 
          title="Abonnement requis"
          message={data.subscriptionAccess.reason || 'Vous devez avoir un abonnement actif pour créer et publier des produits.'}
        />
        <div class="mt-4">
          <Button variant="primary" href="/creator/subscription">
            Gérer mon abonnement
          </Button>
        </div>
      </div>
    {/if}
    
    <!-- Messages de notification -->
    {#if successMessage}
      <div class="bg-green-50 border border-green-200 text-green-800 rounded-2xl p-4 mb-6 flex items-start">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-green-500 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div>
          <p>{successMessage}</p>
        </div>
      </div>
    {/if}
    
    {#if errorMessage}
      <div class="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-4 mb-6 flex items-start">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-red-500 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div>
          <p>{errorMessage}</p>
        </div>
      </div>
    {/if}
    
    <!-- Filtres et recherche -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
      <div class="flex flex-col sm:flex-row gap-4">
        
        <!-- Barre de recherche -->
        <div class="flex-1">
          <div class="relative">
            <input
              type="text"
              placeholder="Rechercher un produit..."
              bind:value={searchQuery}
              class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
            />
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <!-- Filtre par statut -->
        <div class="sm:w-48">
          <div class="relative">
            <select
              bind:value={statusFilter}
              class="w-full px-8 py-2 border border-gray-300 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
            >
              <option value="all">Tous les produits</option>
              <option value="active">Produits actifs</option>
              <option value="inactive">Produits inactifs</option>
            </select>
            <div class="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
            </div>
            <div class="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    {#if loading}
      <!-- État de chargement -->
      <div class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#ea580c]"></div>
        <p class="mt-4 text-gray-600">Chargement de vos produits...</p>
      </div>
    {:else if filteredProducts.length === 0}
      <!-- État vide -->
      <div class="text-center py-12">
        <div class="w-20 h-20 mx-auto mb-4 text-gray-300">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
        <h3 class="text-xl font-semibold text-gray-900 mb-2">
          {products.length === 0 ? 'Aucun produit' : 'Aucun résultat'}
        </h3>
        <p class="text-gray-600 mb-6">
          {products.length === 0 
            ? 'Commencez par ajouter votre première création' 
            : 'Essayez de modifier vos critères de recherche'}
        </p>
        {#if products.length === 0}
          <Button variant="primary" href="/creator/products/new">
            <div class="flex items-center mx-auto">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              Ajouter mon premier produit
            </div>
          </Button>
        {/if}
      </div>
    {:else}
      <!-- Liste des produits -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <!-- En-tête du tableau -->
        <div class="bg-gray-50 px-6 py-4 border-b border-gray-200">
          <div class="grid grid-cols-12 gap-4 text-sm font-medium text-gray-700">
            <div class="col-span-4">Produit</div>
            <div class="col-span-2 text-center">Prix</div>
            <div class="col-span-2 text-center">Stock</div>
            <div class="col-span-2 text-center">Ventes</div>
            <div class="col-span-1 text-center">Statut</div>
            <div class="col-span-1 text-center">Actions</div>
          </div>
        </div>
        
        <!-- Lignes des produits -->
        <div class="divide-y divide-gray-200">
          {#each filteredProducts as product}
            <div class="px-6 py-4 hover:bg-gray-50 transition-colors">
              <div class="grid grid-cols-12 gap-4 items-center">
                
                <!-- Produit -->
                <div class="col-span-4">
                  <div class="flex items-center space-x-4">
                    <!-- Image du produit -->
                    <div class="w-16 h-16 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0 border border-gray-200">
                      {#if product.images && product.images.length > 0}
                        <img 
                          src={product.images[0]} 
                          alt={product.name}
                          class="w-full h-full object-cover"
                        />
                      {:else}
                        <div class="w-full h-full flex items-center justify-center text-gray-400">
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      {/if}
                    </div>
                    
                    <!-- Informations du produit -->
                    <div class="flex-1 min-w-0">
                      <h3 class="font-medium text-gray-900 truncate">{product.name}</h3>
                      <div class="flex items-center text-sm text-gray-500">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                        <span class="truncate">{product.category}</span>
                      </div>
                      <div class="flex items-center text-xs text-gray-400 mt-1">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>Créé le {formatDate(product.createdAt)}</span>
                      </div>
                    </div>
                    
                    <!-- Avatar du créateur -->
                    <div class="w-8 h-8 bg-gray-100 rounded-full overflow-hidden flex-shrink-0 border border-gray-200">
                      {#if data.user.avatar}
                        <img 
                          src={data.user.avatar} 
                          alt="Avatar de {data.user.firstName} {data.user.lastName}"
                          class="w-full h-full object-cover"
                        />
                      {:else}
                        <div class="w-full h-full flex items-center justify-center text-gray-400 bg-gradient-to-br from-[#ea580c] to-orange-600">
                          <span class="text-white text-xs font-medium">
                            {data.user.firstName?.[0]}{data.user.lastName?.[0]}
                          </span>
                        </div>
                      {/if}
                    </div>
                  </div>
                </div>
                
                <!-- Prix -->
                <div class="col-span-2 text-center">
                  <div class="flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span class="font-medium text-gray-900">{formatCurrency(Number(product.price))}</span>
                  </div>
                </div>
                
                <!-- Stock -->
                <div class="col-span-2 text-center">
                  <div class="flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1 {product.stock === 0 ? 'text-red-400' : product.stock <= 5 ? 'text-amber-400' : 'text-gray-400'}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                    <span class="font-medium {product.stock === 0 ? 'text-red-600' : product.stock <= 5 ? 'text-amber-600' : 'text-gray-900'}">
                      {product.stock}
                    </span>
                  </div>
                </div>
                
                <!-- Ventes -->
                <div class="col-span-2 text-center">
                  <div class="flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    <span class="font-medium text-gray-900">{product.sales}</span>
                  </div>
                </div>
                
                <!-- Statut -->
                <div class="col-span-1 text-center">
                  <div class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium {product.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                    <span class="w-1.5 h-1.5 rounded-full {product.isActive ? 'bg-green-600' : 'bg-gray-500'} mr-1.5"></span>
                    {product.isActive ? 'Actif' : 'Inactif'}
                  </div>
                </div>
                
                <!-- Actions -->
                <div class="col-span-1">
                  <div class="grid grid-cols-2 gap-1 w-20 mx-auto">
                    <!-- Modifier -->
                    <a 
                      href="/creator/products/{product.id}/edit"
                      class="p-2 text-gray-400 hover:text-[#ea580c] hover:bg-[#ea580c]/10 rounded-lg transition-colors flex items-center justify-center"
                      aria-label="Modifier le produit"
                      title="Modifier"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </a>
                    
                    <!-- Toggle statut -->
                    <button
                      on:click={() => toggleStatus(product)}
                      class="p-2 {!product.isActive && !data.subscriptionAccess.canPublishProducts ? 'text-gray-300 cursor-not-allowed' : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50'} rounded-lg transition-colors flex items-center justify-center"
                      aria-label={product.isActive ? 'Désactiver le produit' : 'Activer le produit'}
                      disabled={!product.isActive && !data.subscriptionAccess.canPublishProducts}
                      title={!product.isActive && !data.subscriptionAccess.canPublishProducts ? 'Abonnement requis pour publier' : (product.isActive ? 'Désactiver' : 'Activer')}
                    >
                      {#if product.isActive}
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      {:else}
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      {/if}
                    </button>
                    
                    <!-- Dupliquer -->
                    <button
                      on:click={() => duplicateProduct(product)}
                      class="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors flex items-center justify-center"
                      aria-label="Dupliquer le produit"
                      title="Dupliquer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </button>
                    
                    <!-- Supprimer -->
                    <button
                      on:click={() => confirmDelete(product)}
                      class="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center"
                      aria-label="Supprimer le produit"
                      title="Supprimer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          {/each}
        </div>
      </div>
      
      <!-- Résumé -->
      <div class="mt-6 flex items-center justify-center text-gray-600">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <p>
          {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''} 
          {filteredProducts.length !== products.length ? `sur ${products.length}` : ''}
        </p>
      </div>
    {/if}
  </div>
</div>

<!-- Modal de confirmation de suppression -->
<Modal bind:open={showDeleteModal} title="Supprimer le produit" size="sm">
  <div class="p-6 space-y-4">
    <div class="flex items-center space-x-3">
      <div class="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <div>
        <h3 class="font-medium text-gray-900">Êtes-vous sûr ?</h3>
        <p class="text-sm text-gray-600">
          Cette action est irréversible. Le produit "{productToDelete?.name}" sera définitivement supprimé.
        </p>
      </div>
    </div>
  </div>
  
  <div slot="footer" class="px-6 py-4 bg-gray-50 flex justify-end space-x-3">
    <Button variant="ghost" on:click={() => showDeleteModal = false}>
      Annuler
    </Button>
    <Button variant="danger" on:click={deleteProduct}>
      <div class="flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
        Supprimer
      </div>
    </Button>
  </div>
</Modal>