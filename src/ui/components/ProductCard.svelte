<script lang="ts">
  import Button from './Button.svelte';
  import Badge from './Badge.svelte';
  import ImageWithFallback from './ImageWithFallback.svelte';
  import { cartStore } from '../stores/cartStore';
  
  // Types basés sur notre entité Product
  interface Product {
    id: string;
    name: string;
    description: string;
    price: number | string; // Accepter string (de la DB) ou number
    images: string[] | null;
    stock: number;
    isActive: boolean;
    slug: string;
    creator?: {
      id: string;
      firstName: string;
      lastName: string;
    };
  }
  
  export let product: Product;
  export let showCreator = true;
  export let compact = false;
  
  // Formatage du prix (gérer string et number)
  $: formattedPrice = new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(typeof product.price === 'string' ? parseFloat(product.price) : product.price);
  
  // État du produit
  $: isAvailable = product.isActive && product.stock > 0;
  $: stockStatus = product.stock === 0 ? 'Rupture de stock' : product.stock <= 5 ? `Plus que ${product.stock} en stock` : '';
  
  function addToCart() {
    // Convertir le prix en number si c'est une string
    const price = typeof product.price === 'string' ? parseFloat(product.price) : product.price;
    
    // Vérifier que le prix est valide
    if (isNaN(price) || price <= 0) {
      console.error('Prix invalide pour le produit:', product.name, product.price);
      return;
    }
    
    // Utiliser le store global pour ajouter au panier
    cartStore.addItem({
      id: product.id,
      name: product.name,
      price: price,
      stock: product.stock,
      images: product.images || []
    });
  }
</script>

<div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-200 group">
  <!-- Image du produit -->
  <div class="relative aspect-square overflow-hidden bg-gray-100">
    <a href="/product/{product.slug}" class="block w-full h-full">
      <ImageWithFallback
        src={product.images && product.images.length > 0 ? product.images[0] : null}
        alt={product.name}
        className="group-hover:scale-105 transition-transform duration-200"
        fallbackText="Image non disponible"
        fallbackIconSize="h-12 w-12"
      />
    </a>
    
    <!-- Badge de statut -->
    {#if !product.isActive}
      <div class="absolute top-3 left-3">
        <Badge variant="danger">Indisponible</Badge>
      </div>
    {:else if product.stock === 0}
      <div class="absolute top-3 left-3">
        <Badge variant="warning">Rupture</Badge>
      </div>
    {:else if product.stock <= 5}
      <div class="absolute top-3 left-3">
        <Badge variant="warning">Stock limité</Badge>
      </div>
    {/if}
    
    <!-- Actions rapides -->
    <div class="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
      <button 
        class="p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors"
        aria-label="Ajouter aux favoris"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-500 hover:text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>
    </div>
  </div>
  
  <!-- Contenu -->
  <div class="p-4 space-y-3">
    <!-- Nom et description -->
    <div class="space-y-1">
      <h3 class="font-semibold text-gray-900 line-clamp-1">
        <a href="/product/{product.slug}" class="hover:text-[#ea580c] transition-colors">
          {product.name}
        </a>
      </h3>
      {#if !compact}
        <p class="text-sm text-gray-600 line-clamp-2">{product.description}</p>
      {/if}
    </div>
    
    <!-- Créateur -->
    {#if showCreator && product.creator}
      <div class="flex items-center space-x-2 text-sm text-gray-500">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        <span>Par {product.creator.firstName} {product.creator.lastName}</span>
      </div>
    {/if}
    
    <!-- Prix et stock -->
    <div class="flex items-center justify-between">
      <div class="space-y-1">
        <p class="text-xl font-bold text-[#ea580c]">{formattedPrice}</p>
        {#if stockStatus}
          <p class="text-xs text-amber-600">{stockStatus}</p>
        {/if}
      </div>
      
      <!-- Action d'achat -->
      <div class="flex items-center space-x-2">
        {#if isAvailable}
          <Button 
            variant="primary" 
            size="sm"
            on:click={addToCart}
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Ajouter
          </Button>
        {:else}
          <Button 
            variant="secondary" 
            size="sm"
            disabled
          >
            Indisponible
          </Button>
        {/if}
      </div>
    </div>
  </div>
</div>

<style>
  .line-clamp-1 {
    display: -webkit-box;
    -webkit-line-clamp: 1;
    line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
