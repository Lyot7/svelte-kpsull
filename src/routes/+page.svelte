<script lang="ts">
  import { onMount } from 'svelte';
  import Button from '../ui/components/Button.svelte';
  import ProductCard from '../ui/components/ProductCard.svelte';
  import FilterPill from '../ui/components/FilterPill.svelte';
  import Header from '../ui/components/Header.svelte';
  
  // Données et état
  let products: any[] = [];
  let loading = false;
  let error = '';
  
  // Filtres
  let activeFilters = {
    category: '',
    minPrice: 0,
    maxPrice: 1000,
    search: ''
  };
  
  // Scroll vers les créations
  function scrollToProducts() {
    const element = document.getElementById('products-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }
  
  // Produits de démonstration
  const demoProducts = [
    {
      id: '1',
      name: 'T-shirt artisanal en coton bio',
      description: 'T-shirt unique en coton biologique, teinture naturelle',
      price: 45,
      images: ['/demo-tshirt.jpg'],
      stock: 12,
      isActive: true,
      slug: 'tshirt-artisanal-coton-bio',
      category: 'vetements',
      creator: { id: '1', firstName: 'Marie', lastName: 'Dupont' }
    },
    {
      id: '2', 
      name: 'Casquette brodée main',
      description: 'Casquette en lin avec broderie artisanale unique',
      price: 35,
      images: ['/demo-casquette.jpg'],
      stock: 8,
      isActive: true,
      slug: 'casquette-brodee-main',
      category: 'accessoire',
      creator: { id: '2', firstName: 'Jean', lastName: 'Martin' }
    }
  ];
  
  // Initialiser avec des produits de démo
  onMount(() => {
    products = demoProducts;
  });
  
  // Filtrer les produits
  $: filteredProducts = products.filter(product => {
    let matches = true;
    
    if (activeFilters.category && product.category !== activeFilters.category) {
      matches = false;
    }
    
    if (product.price < activeFilters.minPrice || product.price > activeFilters.maxPrice) {
      matches = false;
    }
    
    if (activeFilters.search && !product.name.toLowerCase().includes(activeFilters.search.toLowerCase())) {
      matches = false;
    }
    
    return matches;
  });
  
  // Gestion des filtres
  function updateFilter(key: string, value: any) {
    activeFilters = { ...activeFilters, [key]: value };
  }
  
  function clearFilters() {
    activeFilters = {
      category: '',
      minPrice: 0,
      maxPrice: 1000,
      search: ''
    };
  }
</script>

<svelte:head>
  <title>KPSULL - Marketplace des créateurs</title>
  <meta name="description" content="Découvrez et achetez des créations uniques de nos créateurs talentueux sur KPSULL." />
</svelte:head>

<!-- Header -->
<Header user={null} />

<main>
  <!-- Section Hero -->
  <section class="bg-gradient-to-br from-gray-50 to-gray-100 py-20">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center space-y-8">
        
        <!-- Logo et titre principal -->
        <div class="space-y-4">
          <div class="flex justify-center">
            <div class="w-20 h-20 bg-[#ea580c] rounded-3xl flex items-center justify-center shadow-lg">
              <span class="text-white font-bold text-3xl">K</span>
            </div>
          </div>
          <h1 class="font-asimovian text-5xl sm:text-6xl font-bold text-gray-900">
            KPSULL
          </h1>
        </div>
        
        <!-- Description -->
        <div class="max-w-3xl mx-auto space-y-6">
          <h2 class="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight">
            La marketplace qui met en valeur 
            <span class="text-[#ea580c]">vos créations</span>
          </h2>
          <p class="text-xl text-gray-600 leading-relaxed">
            Découvrez des créations uniques de créateurs talentueux. 
            Vêtements, accessoires et objets d'art authentiques, fabriqués avec passion.
          </p>
        </div>
        
        <!-- Boutons d'action -->
        <div class="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Button
            variant="primary"
            size="lg"
            on:click={scrollToProducts}
          >
            🛍️ Voir les créations
          </Button>
          <Button
            variant="secondary"
            size="lg"
            href="/auth/creator"
          >
            🎨 Publier mes créations
          </Button>
        </div>
      </div>
    </div>
  </section>
  
  <!-- Section Produits -->
  <section id="products-section" class="py-16 bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <!-- Titre de section -->
      <div class="text-center mb-12">
        <h2 class="text-3xl font-bold text-gray-900 mb-4">
          Découvrez nos créations
        </h2>
        <p class="text-gray-600 max-w-2xl mx-auto">
          Explorez notre sélection de produits uniques, créés avec passion par nos artisans.
        </p>
      </div>
      
      <!-- Filtres -->
      <div class="bg-gray-50 rounded-2xl p-6 mb-8">
        <div class="space-y-6">
          
          <!-- Barre de recherche -->
          <div class="max-w-md mx-auto">
            <div class="relative">
              <input
                type="text"
                placeholder="Rechercher une création..."
                bind:value={activeFilters.search}
                class="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
              />
              <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span class="text-gray-400 text-lg">🔍</span>
              </div>
            </div>
          </div>
          
          <!-- Filtres par catégorie -->
          <div class="space-y-4">
            <h3 class="font-semibold text-gray-900">Catégories</h3>
            <div class="flex flex-wrap gap-3">
              <FilterPill
                label="Tous"
                active={!activeFilters.category}
                on:click={() => updateFilter('category', '')}
              />
              <FilterPill
                label="Homme"
                active={activeFilters.category === 'homme'}
                on:click={() => updateFilter('category', 'homme')}
              />
              <FilterPill
                label="Femme"
                active={activeFilters.category === 'femme'}
                on:click={() => updateFilter('category', 'femme')}
              />
              <FilterPill
                label="Accessoires"
                active={activeFilters.category === 'accessoire'}
                on:click={() => updateFilter('category', 'accessoire')}
              />
              <FilterPill
                label="Vêtements"
                active={activeFilters.category === 'vetements'}
                on:click={() => updateFilter('category', 'vetements')}
              />
            </div>
          </div>
          
          <!-- Filtre de prix -->
          <div class="space-y-4">
            <h3 class="font-semibold text-gray-900">Prix</h3>
            <div class="grid grid-cols-2 gap-4 max-w-md">
              <div>
                <label for="price-min" class="block text-sm text-gray-600 mb-1">Prix min</label>
                <input
                  id="price-min"
                  type="number"
                  min="0"
                  bind:value={activeFilters.minPrice}
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
                />
              </div>
              <div>
                <label for="price-max" class="block text-sm text-gray-600 mb-1">Prix max</label>
                <input
                  id="price-max"
                  type="number"
                  min="0"
                  bind:value={activeFilters.maxPrice}
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
                />
              </div>
            </div>
          </div>
          
          <!-- Bouton effacer les filtres -->
          {#if activeFilters.category || activeFilters.search || activeFilters.minPrice > 0 || activeFilters.maxPrice < 1000}
            <div class="text-center">
              <Button variant="ghost" on:click={clearFilters}>
                Effacer tous les filtres
              </Button>
            </div>
          {/if}
        </div>
      </div>
      
      <!-- Grille des produits -->
      {#if loading}
        <div class="text-center py-12">
          <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#ea580c]"></div>
          <p class="mt-4 text-gray-600">Chargement des créations...</p>
        </div>
      {:else if error}
        <div class="text-center py-12">
          <p class="text-red-600">{error}</p>
        </div>
      {:else if filteredProducts.length === 0}
        <div class="text-center py-12">
          <div class="text-6xl mb-4">🔍</div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">Aucune création trouvée</h3>
          <p class="text-gray-600">Essayez de modifier vos critères de recherche.</p>
        </div>
      {:else}
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {#each filteredProducts as product (product.id)}
            <ProductCard {product} />
          {/each}
        </div>
      {/if}
    </div>
  </section>
  
  <!-- Section CTA pour créateurs -->
  <section class="bg-[#ea580c] py-16">
    <div class="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
      <div class="space-y-6">
        <h2 class="text-3xl sm:text-4xl font-bold text-white">
          Vous êtes créateur ?
        </h2>
        <p class="text-xl text-orange-100">
          Rejoignez notre communauté de créateurs et vendez vos créations uniques.
        </p>
        <div class="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Button variant="secondary" size="lg" href="/auth/creator">
            Devenir créateur
          </Button>
        </div>
      </div>
    </div>
  </section>
</main>
