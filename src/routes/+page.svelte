<script lang="ts">
  import { onMount } from 'svelte';
  import Button from '../ui/components/Button.svelte';
  import ProductCard from '../ui/components/ProductCard.svelte';
  import FilterPill from '../ui/components/FilterPill.svelte';
  import Header from '../ui/components/Header.svelte';
  import PriceRangeSlider from '../ui/components/PriceRangeSlider.svelte';
  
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
  <section class=" py-20">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center space-y-8">
        
        <!-- Logo et titre principal -->
        <div class="space-y-4">
          <div class="flex justify-center">
            <div class="w-20 h-20 flex items-center justify-center p-3">
              <img src="/svelte-logo.svg" alt="Logo KPSULL" class="w-full h-full" />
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
      
      <!-- Layout avec sidebar à gauche et produits à droite -->
      <div class="flex flex-col lg:flex-row gap-8">
        
        <!-- Sidebar de filtres (à gauche) -->
        <aside class="lg:w-1/4 bg-gray-50 rounded-2xl p-6 h-fit lg:sticky lg:top-24">
          <div class="space-y-8">
            
            <!-- Titre filtres -->
            <div class="flex justify-between items-center">
              <h3 class="font-bold text-lg text-gray-900">Filtres</h3>
              {#if activeFilters.category || activeFilters.search || activeFilters.minPrice > 0 || activeFilters.maxPrice < 1000}
                <Button variant="ghost" size="sm" on:click={clearFilters}>
                  Tout effacer
                </Button>
              {/if}
            </div>
            
            <!-- Barre de recherche -->
            <div>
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
            
            <!-- Filtres par catégories groupées -->
            <!-- Genre -->
            <div class="space-y-4">
              <h3 class="font-semibold text-gray-900">Genre</h3>
              <div class="flex flex-col gap-2">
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
              </div>
            </div>
            
            <!-- Type de produit -->
            <div class="space-y-4">
              <h3 class="font-semibold text-gray-900">Type de produit</h3>
              <div class="flex flex-col gap-2">
                <FilterPill
                  label="Vêtements"
                  active={activeFilters.category === 'vetements'}
                  on:click={() => updateFilter('category', 'vetements')}
                />
                <FilterPill
                  label="Accessoires"
                  active={activeFilters.category === 'accessoire'}
                  on:click={() => updateFilter('category', 'accessoire')}
                />
              </div>
            </div>
            
            <!-- Filtre de prix avec slider -->
            <div class="space-y-4">
              <h3 class="font-semibold text-gray-900">Prix</h3>
              <PriceRangeSlider
                bind:minPrice={activeFilters.minPrice}
                bind:maxPrice={activeFilters.maxPrice}
                min={0}
                max={1000}
                step={10}
                on:change={({ detail }) => {
                  updateFilter('minPrice', detail.minPrice);
                  updateFilter('maxPrice', detail.maxPrice);
                }}
              />
            </div>
          </div>
        </aside>
        
        <!-- Contenu principal (à droite) -->
        <div class="lg:w-3/4">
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
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {#each filteredProducts as product (product.id)}
                <ProductCard {product} />
              {/each}
            </div>
          {/if}
        </div>
      </div>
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
