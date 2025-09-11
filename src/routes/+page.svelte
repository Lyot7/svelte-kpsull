<script lang="ts">
  import { onMount } from 'svelte';
  import Button from '../ui/components/Button.svelte';
  import ProductCard from '../ui/components/ProductCard.svelte';
  import FilterPill from '../ui/components/FilterPill.svelte';
  import PriceRangeSlider from '../ui/components/PriceRangeSlider.svelte';
  import type { PageData } from './$types';
  
  export let data: PageData;
  
  // Variable pour déterminer si l'utilisateur est connecté
  const userIsLoggedIn = !!data.user;
  
  // État de l'accordéon des filtres sur mobile
  let isFilterAccordionOpen = false;
  
  // Détecter si on est sur mobile
  let isMobile = false;
  
  // Vérifier la taille de l'écran au chargement et au redimensionnement
  function checkMobile() {
    isMobile = window.innerWidth < 1024; // 1024px est la breakpoint lg dans Tailwind
  }
  
  onMount(() => {
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  });
  
  // Fonction pour basculer l'accordéon des filtres
  function toggleFilterAccordion() {
    isFilterAccordionOpen = !isFilterAccordionOpen;
  }
  
  // Données et état
  let products = data.products;
  let loading = false;
  let error = '';
  
  // Filtres
  let activeFilters = {
    category: '',
    subCategory: '',
    minPrice: 0,
    maxPrice: 9999,
    search: ''
  };
  
  // Scroll vers les créations
  function scrollToProducts() {
    const element = document.getElementById('products-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }
  
  // Les produits sont maintenant chargés depuis le serveur via data.products
  
  // Filtrer les produits
  $: filteredProducts = products.filter(product => {
    let matches = true;
    
    // Filtre par catégorie principale
    if (activeFilters.category) {
      // Si c'est une catégorie principale, vérifier si le produit appartient à cette catégorie ou à ses sous-catégories
      if (product.category.parentId === activeFilters.category || product.category.id === activeFilters.category) {
        // Si on a aussi une sous-catégorie sélectionnée, vérifier qu'elle correspond
        if (activeFilters.subCategory && product.category.id !== activeFilters.subCategory) {
          matches = false;
        }
      } else {
        matches = false;
      }
    }
    
    // Filtre par sous-catégorie uniquement (si pas de catégorie principale)
    if (activeFilters.subCategory && !activeFilters.category && product.category.id !== activeFilters.subCategory) {
      matches = false;
    }
    
    // Convertir le prix en nombre pour la comparaison
    const productPrice = typeof product.price === 'string' ? parseFloat(product.price) : product.price;
    if (productPrice < activeFilters.minPrice || productPrice > activeFilters.maxPrice) {
      matches = false;
    }
    
    // Filtre par recherche
    if (activeFilters.search && !product.name.toLowerCase().includes(activeFilters.search.toLowerCase())) {
      matches = false;
    }
    
    return matches;
  });

  // Debug: afficher les filtres actifs
  $: console.log('Filtres actifs:', activeFilters);
  $: console.log('Produits filtrés:', filteredProducts.length, 'sur', products.length);
  
  // Gestion des filtres
  function updateFilter(key: string, value: any) {
    activeFilters = { ...activeFilters, [key]: value };
  }
  
  function clearFilters() {
    activeFilters = {
      category: '',
      subCategory: '',
      minPrice: 0,
      maxPrice: 9999,
      search: ''
    };
  }

  // Fonction pour obtenir les sous-catégories d'une catégorie principale
  function getSubCategories(categoryId: string) {
    return data.categories.sub.filter(sub => sub.parentId === categoryId);
  }
</script>

<svelte:head>
  <title>KPSULL - Marketplace des créateurs</title>
  <meta name="description" content="Découvrez et achetez des créations uniques de nos créateurs talentueux sur KPSULL." />
</svelte:head>

<!-- Le Header est maintenant dans le layout principal -->

<!-- La hero section est masquée si l'utilisateur est connecté -->

<main>
  <!-- Section Hero - Visible uniquement si l'utilisateur n'est pas connecté -->
  {#if !userIsLoggedIn}
  <section class="py-20">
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
            href="/auth/register/creator"
          >
            🎨 Publier mes créations
          </Button>
        </div>
      </div>
    </div>
  </section>
  {/if}
  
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
        
        <!-- Sidebar de filtres (à gauche) - Adaptée pour mobile en accordéon -->
        <aside class="lg:w-1/4">
          <!-- Bouton d'accordéon pour mobile uniquement -->
          <div class="lg:hidden bg-gray-50 rounded-2xl p-4 mb-4">
            <button 
              class="w-full flex justify-between items-center" 
              on:click={toggleFilterAccordion}
              aria-expanded={isFilterAccordionOpen}
              aria-controls="filter-accordion"
            >
              <div class="flex items-center">
                <span class="mr-2">🔍</span>
                <span class="font-bold text-lg text-gray-900">Filtres</span>
              </div>
              <svg 
                class="w-5 h-5 transition-transform {isFilterAccordionOpen ? 'rotate-180' : ''}" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
          
          <!-- Contenu des filtres (toujours visible sur desktop, accordéon sur mobile) -->
          <div 
            id="filter-accordion" 
            class="bg-gray-50 rounded-2xl p-6 h-fit lg:sticky lg:top-24 {isMobile && !isFilterAccordionOpen ? 'hidden' : ''}"
          >
            <div class="space-y-8">
              
              <!-- Titre filtres (visible uniquement sur desktop car déjà dans le bouton d'accordéon sur mobile) -->
              <div class="flex justify-between items-center">
                <h3 class="font-bold text-lg text-gray-900 hidden lg:block">Filtres</h3>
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
              
              <!-- Filtres par catégories -->
              <div class="space-y-4">
                <div class="flex items-center justify-between">
                  <h3 class="font-semibold text-gray-900">Catégories</h3>
                  {#if activeFilters.category || activeFilters.subCategory}
                    <button
                      class="text-sm text-[#ea580c] hover:text-orange-600 font-medium"
                      on:click={clearFilters}
                    >
                      Effacer
                    </button>
                  {/if}
                </div>
                <div class="space-y-2">
                  <!-- Catégories principales -->
                  {#each data.categories.main as category}
                    {@const subCategories = getSubCategories(category.id)}
                    {@const categoryProductsCount = products.filter(p => p.category.parentId === category.id).length}
                    <div class="space-y-1">
                      <button
                        class="w-full text-left px-4 py-3 rounded-xl border-2 transition-all duration-200 {activeFilters.category === category.id ? 'border-[#ea580c] bg-orange-50 text-[#ea580c]' : 'border-gray-200 hover:border-gray-300 text-gray-700'}"
                        on:click={() => {
                          // Si la catégorie est déjà sélectionnée, la désélectionner
                          if (activeFilters.category === category.id) {
                            updateFilter('category', '');
                            updateFilter('subCategory', '');
                          } else {
                            updateFilter('category', category.id);
                            updateFilter('subCategory', '');
                          }
                        }}
                      >
                        <div class="flex items-center justify-between">
                          <span class="font-medium">{category.name}</span>
                          <div class="flex items-center gap-2">
                            <span class="text-sm text-gray-500">{categoryProductsCount}</span>
                            {#if subCategories.length > 0}
                              <svg 
                                class="w-4 h-4 transition-transform {activeFilters.category === category.id ? 'rotate-180' : ''}" 
                                fill="none" 
                                viewBox="0 0 24 24" 
                                stroke="currentColor"
                              >
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                              </svg>
                            {/if}
                </div>
              </div>
                      </button>
                      
                      <!-- Sous-catégories en accordéon -->
                      {#if activeFilters.category === category.id && subCategories.length > 0}
                        <div class="ml-4 space-y-1 border-l-2 border-gray-100 pl-4">
                          {#each subCategories as subCategory}
                            {@const subCategoryProductsCount = products.filter(p => p.category.id === subCategory.id).length}
                            <button
                              class="w-full text-left px-3 py-2 rounded-lg transition-all duration-200 {activeFilters.subCategory === subCategory.id ? 'bg-[#ea580c] text-white' : 'hover:bg-gray-100 text-gray-600'}"
                              on:click={() => {
                                // Si la sous-catégorie est déjà sélectionnée, la désélectionner
                                if (activeFilters.subCategory === subCategory.id) {
                                  updateFilter('subCategory', '');
                                } else {
                                  updateFilter('subCategory', subCategory.id);
                                }
                              }}
                            >
                              <div class="flex items-center justify-between">
                                <span class="text-sm font-medium">{subCategory.name}</span>
                                <span class="text-xs {activeFilters.subCategory === subCategory.id ? 'text-orange-100' : 'text-gray-400'}">{subCategoryProductsCount}</span>
                              </div>
                            </button>
                          {/each}
                        </div>
                      {/if}
                    </div>
                  {/each}
                </div>
              </div>
              
              <!-- Filtre de prix avec inputs -->
              <div class="space-y-4">
                <h3 class="font-semibold text-gray-900">Prix</h3>
                <div class="flex gap-3">
                  <div class="flex-1">
                    <label for="min-price" class="block text-sm font-medium text-gray-700 mb-1">
                      Min (€)
                    </label>
                    <input
                      id="min-price"
                      type="number"
                      min="0"
                      max="9999"
                      step="1"
                      bind:value={activeFilters.minPrice}
                      on:input={() => updateFilter('minPrice', activeFilters.minPrice)}
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-[#ea580c] focus:outline-none text-center font-medium"
                      placeholder="0"
                    />
                  </div>
                  <div class="flex-1">
                    <label for="max-price" class="block text-sm font-medium text-gray-700 mb-1">
                      Max (€)
                    </label>
                    <input
                      id="max-price"
                      type="number"
                      min="0"
                      max="9999"
                      step="1"
                      bind:value={activeFilters.maxPrice}
                      on:input={() => updateFilter('maxPrice', activeFilters.maxPrice)}
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-[#ea580c] focus:outline-none text-center font-medium"
                      placeholder="9999"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>
        
        <!-- Contenu principal (à droite) -->
        <div class="lg:w-3/4">
          
          <!-- Bouton effacer les filtres -->
          {#if activeFilters.category || activeFilters.subCategory || activeFilters.search || activeFilters.minPrice > 0 || activeFilters.maxPrice < 9999}
            <div class="mb-6">
              <Button variant="ghost" size="sm" on:click={clearFilters}>
                Effacer les filtres
              </Button>
            </div>
          {/if}
          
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
            <div class="grid gds-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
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
