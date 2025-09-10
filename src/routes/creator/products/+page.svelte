<script lang="ts">
  import { onMount } from 'svelte';
  import Button from '../../../ui/components/Button.svelte';
  import Header from '../../../ui/components/Header.svelte';
  import Badge from '../../../ui/components/Badge.svelte';
  import Modal from '../../../ui/components/Modal.svelte';
  
  // État des produits
  let products: any[] = [];
  let loading = true;
  let showDeleteModal = false;
  let productToDelete: any = null;
  
  // Filtres
  let statusFilter = 'all'; // all, active, inactive
  let searchQuery = '';
  
  // Simuler le chargement des produits
  onMount(async () => {
    setTimeout(() => {
      products = [
        {
          id: '1',
          name: 'T-shirt artisanal en coton bio',
          description: 'T-shirt unique en coton biologique, teinture naturelle',
          price: 45.00,
          stock: 12,
          isActive: true,
          images: ['/demo-tshirt.jpg'],
          category: 'Vêtements > Hauts > T-shirt',
          sales: 8,
          createdAt: new Date('2024-01-10')
        },
        {
          id: '2',
          name: 'Casquette brodée main',
          description: 'Casquette en lin avec broderie artisanale unique',
          price: 35.00,
          stock: 0,
          isActive: false,
          images: ['/demo-casquette.jpg'],
          category: 'Accessoires > Casquette',
          sales: 3,
          createdAt: new Date('2024-01-05')
        },
        {
          id: '3',
          name: 'Sac en toile recyclée',
          description: 'Sac écologique fait main à partir de toile recyclée',
          price: 65.00,
          stock: 15,
          isActive: true,
          images: ['/demo-sac.jpg'],
          category: 'Accessoires > Sac',
          sales: 12,
          createdAt: new Date('2024-01-01')
        }
      ];
      loading = false;
    }, 800);
  });
  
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
  
  // Actions produits
  function confirmDelete(product: any) {
    productToDelete = product;
    showDeleteModal = true;
  }
  
  async function deleteProduct() {
    if (productToDelete) {
      // TODO: Appel API pour supprimer
      products = products.filter(p => p.id !== productToDelete.id);
      showDeleteModal = false;
      productToDelete = null;
    }
  }
  
  async function toggleStatus(product: any) {
    // TODO: Appel API pour changer le statut
    const index = products.findIndex(p => p.id === product.id);
    if (index !== -1) {
      products[index].isActive = !products[index].isActive;
      products = [...products]; // Déclencher la réactivité
    }
  }
  
  function duplicateProduct(product: any) {
    // TODO: Implémenter la duplication
    console.log('Dupliquer produit:', product.name);
  }
</script>

<svelte:head>
  <title>Mes Produits | KPSULL</title>
</svelte:head>

<!-- Header -->
<Header user={{firstName: 'Jane', lastName: 'Smith', role: 'creator', email: 'jane@example.com'}} />

<div class="min-h-screen bg-gray-50">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    
    <!-- En-tête -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Mes Produits</h1>
        <p class="text-gray-600">Gérez votre catalogue de créations</p>
      </div>
      <Button variant="primary" href="/creator/products/new">
        ➕ Ajouter un produit
      </Button>
    </div>
    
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
              class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
            />
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span class="text-gray-400">🔍</span>
            </div>
          </div>
        </div>
        
        <!-- Filtre par statut -->
        <div class="sm:w-48">
          <select
            bind:value={statusFilter}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
          >
            <option value="all">Tous les produits</option>
            <option value="active">Produits actifs</option>
            <option value="inactive">Produits inactifs</option>
          </select>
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
        <div class="text-6xl mb-4">📦</div>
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
            Ajouter mon premier produit
          </Button>
        {/if}
      </div>
    {:else}
      <!-- Liste des produits -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        
        <!-- En-tête du tableau -->
        <div class="bg-gray-50 px-6 py-4 border-b border-gray-200">
          <div class="grid grid-cols-12 gap-4 text-sm font-medium text-gray-900">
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
                    <div class="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden">
                      {#if product.images.length > 0}
                        <img 
                          src={product.images[0]} 
                          alt={product.name}
                          class="w-full h-full object-cover"
                        />
                      {:else}
                        <div class="w-full h-full flex items-center justify-center text-gray-400">
                          📷
                        </div>
                      {/if}
                    </div>
                    <div class="flex-1 min-w-0">
                      <h3 class="font-medium text-gray-900 truncate">{product.name}</h3>
                      <p class="text-sm text-gray-500 truncate">{product.category}</p>
                      <p class="text-xs text-gray-400">Créé le {formatDate(product.createdAt)}</p>
                    </div>
                  </div>
                </div>
                
                <!-- Prix -->
                <div class="col-span-2 text-center">
                  <span class="font-medium text-gray-900">{formatCurrency(product.price)}</span>
                </div>
                
                <!-- Stock -->
                <div class="col-span-2 text-center">
                  <span class="font-medium {product.stock === 0 ? 'text-red-600' : product.stock <= 5 ? 'text-amber-600' : 'text-gray-900'}">
                    {product.stock}
                  </span>
                </div>
                
                <!-- Ventes -->
                <div class="col-span-2 text-center">
                  <span class="font-medium text-gray-900">{product.sales}</span>
                </div>
                
                <!-- Statut -->
                <div class="col-span-1 text-center">
                  {#if product.isActive}
                    <Badge variant="success" size="sm">Actif</Badge>
                  {:else}
                    <Badge variant="secondary" size="sm">Inactif</Badge>
                  {/if}
                </div>
                
                <!-- Actions -->
                <div class="col-span-1 text-center">
                  <div class="relative">
                    <div class="flex items-center justify-center space-x-2">
                      <!-- Modifier -->
                      <a 
                        href="/creator/products/{product.id}/edit"
                        class="p-2 text-gray-400 hover:text-[#ea580c] transition-colors"
                        title="Modifier"
                      >
                        ✏️
                      </a>
                      
                      <!-- Toggle statut -->
                      <button
                        on:click={() => toggleStatus(product)}
                        class="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                        title={product.isActive ? 'Désactiver' : 'Activer'}
                      >
                        {product.isActive ? '👁️' : '👁️‍🗨️'}
                      </button>
                      
                      <!-- Dupliquer -->
                      <button
                        on:click={() => duplicateProduct(product)}
                        class="p-2 text-gray-400 hover:text-green-600 transition-colors"
                        title="Dupliquer"
                      >
                        📋
                      </button>
                      
                      <!-- Supprimer -->
                      <button
                        on:click={() => confirmDelete(product)}
                        class="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        title="Supprimer"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          {/each}
        </div>
      </div>
      
      <!-- Résumé -->
      <div class="mt-6 text-center text-gray-600">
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
        <span class="text-red-600 text-xl">⚠️</span>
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
      Supprimer
    </Button>
  </div>
</Modal>
