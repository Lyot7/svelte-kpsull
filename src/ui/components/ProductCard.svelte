<script lang="ts">
  import Button from './Button.svelte';
  import Badge from './Badge.svelte';
  
  // Types basés sur notre entité Product
  interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    images: string[];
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
  
  // Formatage du prix
  $: formattedPrice = new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(product.price);
  
  // Image principale
  $: primaryImage = product.images.length > 0 ? product.images[0] : '/placeholder-product.jpg';
  
  // État du produit
  $: isAvailable = product.isActive && product.stock > 0;
  $: stockStatus = product.stock === 0 ? 'Rupture de stock' : product.stock <= 5 ? `Plus que ${product.stock} en stock` : '';
  
  function addToCart() {
    // TODO: Implémenter l'ajout au panier
    console.log('Add to cart:', product.id);
  }
</script>

<div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-200 group">
  <!-- Image du produit -->
  <div class="relative aspect-square overflow-hidden bg-gray-100">
    <a href="/product/{product.slug}" class="block w-full h-full">
      <img 
        src={primaryImage} 
        alt={product.name}
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
        loading="lazy"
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
      <button class="p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors">
        <span class="text-lg">❤️</span>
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
        <span>👤</span>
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
            🛒 Ajouter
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
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
