<script lang="ts">
  import { page } from '$app/stores';
  import { goto, invalidateAll } from '$app/navigation';
  import Button from './Button.svelte';
  import CartButton from './CartButton.svelte';
  import Dropdown from './Dropdown.svelte';
  import { onMount } from 'svelte';
  import { cartStore } from '../stores/cartStore';
  
  // État pour les données utilisateur mises à jour
  let userData: typeof user = null;
  
  // Mettre à jour les données utilisateur quand elles changent
  $: userData = user;
  
  // Fonction pour mettre à jour les données utilisateur
  async function refreshUserData() {
    try {
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        userData = await response.json();
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour des données utilisateur:', error);
    }
  }
  
  // Références pour les menus
  let accountButtonRef: HTMLElement;
  let mobileMenuButtonRef: HTMLElement;
  
  // État pour les liens actifs
  let currentPath = '';
  let isDashboardActive = false;
  let isProductsActive = false;
  let isOrdersActive = false;
  
  // Props
  export let user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: 'client' | 'creator';
    avatar?: string;
    isEmailVerified?: boolean;
    phone?: string;
    createdAt?: Date;
    updatedAt?: Date;
  } | null = null; // User de la session
  
  // Props spécifiques pour le créateur
  export let creatorStats: {
    productsCount: number;
    ordersCount: number;
  } | null = null;
  
  // État du panier
  let cartItems: any[] = [];
  let cartTotal = 0;
  let isCartOpen = false;
  let previousCartLength = 0; // Pour détecter les ajouts au panier
  
  // Charger le panier depuis le localStorage ou l'API
  onMount(() => {
    // Toujours charger depuis localStorage d'abord pour persister le panier
    cartStore.loadFromLocalStorage();
    
    // Si l'utilisateur est connecté, transférer/fusionner les paniers
    if (user) {
      // Délai pour éviter les conflits de chargement
      setTimeout(() => {
        cartStore.transferToUser();
      }, 100);
      
      // Rafraîchir les données utilisateur
      refreshUserData();
    }
    
    // S'abonner aux changements du panier
    const unsubscribe = cartStore.subscribe(items => {
      // Détecter si un article a été ajouté au panier
      const currentCartLength = items.reduce((total, item) => total + item.quantity, 0);
      if (currentCartLength > previousCartLength) {
        // Un article a été ajouté, faire redescendre le header
        showHeader();
      }
      previousCartLength = currentCartLength;
      
      // Mettre à jour les données du panier
      cartItems = items;
      cartTotal = items.reduce((total, item) => total + (item.price * item.quantity), 0);
    });
    
    return unsubscribe;
  });
  
  function toggleCart() {
    isCartOpen = !isCartOpen;
    if (isCartOpen) {
      isMenuOpen = false;
      isAccountMenuOpen = false;
    }
  }
  
  // Ces fonctions ne sont plus nécessaires car elles sont gérées par le store global
  
  let isMenuOpen = false;
  let isAccountMenuOpen = false;
  let isHeaderVisible = true;
  let lastScrollY = 0;
  let isMobile = false;
  
  // Gestion du scroll pour cacher/afficher le header
  function handleScroll() {
    const currentScrollY = window.scrollY;
    
    if (currentScrollY > lastScrollY && currentScrollY > 100) {
      // Scroll vers le bas et pas tout en haut
      isHeaderVisible = false;
    } else {
      // Scroll vers le haut ou tout en haut
      isHeaderVisible = true;
    }
    
    lastScrollY = currentScrollY;
  }
  
  // Fonction pour forcer l'affichage du header
  function showHeader() {
    isHeaderVisible = true;
  }
  
  // Vérifier si l'écran est mobile
  function checkMobile() {
    if (typeof window !== 'undefined') {
      isMobile = window.innerWidth < 768;
    }
  }
  
  // Utilisation de $: pour réagir aux changements de $page.url.pathname
  $: {
    if (typeof window !== 'undefined') {
      currentPath = $page.url.pathname;
      isDashboardActive = currentPath === '/creator/dashboard';
      isProductsActive = currentPath.includes('/creator/products');
      isOrdersActive = currentPath.includes('/creator/orders');
    }
  }
  
  onMount(() => {
    // Ajouter les écouteurs d'événements
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', checkMobile);
    
    // Vérifier la taille initiale
    checkMobile();
    
    // Mettre à jour le chemin actuel
    currentPath = window.location.pathname;
    isDashboardActive = currentPath === '/creator/dashboard';
    isProductsActive = currentPath.includes('/creator/products');
    isOrdersActive = currentPath.includes('/creator/orders');
    
    return () => {
      // Nettoyer les écouteurs d'événements
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', checkMobile);
    };
  });
  
  function toggleMenu() {
    isMenuOpen = !isMenuOpen;
    if (isMenuOpen) {
      isAccountMenuOpen = false;
    }
  }
  
  function toggleAccountMenu() {
    isAccountMenuOpen = !isAccountMenuOpen;
    if (isAccountMenuOpen && isMobile) {
      isMenuOpen = false;
    }
  }
  
  function closeMenus() {
    isMenuOpen = false;
    isAccountMenuOpen = false;
  }
  
  async function handleLogout() {
    try {
      // Appel à l'API de déconnexion
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      
      if (response.ok) {
        // Gérer la déconnexion du panier (basculer vers le panier local)
        cartStore.handleLogout();
        
        // Fermer les menus
        closeMenus();
        
        // Recharger complètement la page pour afficher la hero section
        window.location.href = '/';
      } else {
        console.error('Erreur lors de la déconnexion');
      }
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  }
</script>

<header class="fixed top-0 left-0 right-0 z-50 bg-white transition-transform duration-300 {isHeaderVisible ? 'translate-y-0' : '-translate-y-[200%]'} border-b border-gray-100">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="flex items-center justify-between h-16">
      
      <!-- Logo et nom KPSULL -->
      <div class="flex items-center">
        <a href={user?.role === 'creator' ? '/creator/dashboard' : '/'} class="flex items-center space-x-2" on:click={closeMenus}>
          <div class="w-6 h-6 flex items-center justify-center">
            <img src="/svelte-logo.svg" alt="Logo KPSULL" class="w-full h-full" />
          </div>
          <span class="font-asimovian text-lg font-bold text-gray-900">KPSULL</span>
        </a>
        
        <!-- Navbar pour les créateurs -->
        {#if user?.role === 'creator' && !isMobile}
          <nav class="ml-8 hidden md:flex">
            <ul class="flex space-x-6">
              <li>
                <a 
                  href="/creator/dashboard" 
                  class="text-sm font-medium text-gray-700 hover:text-[#ea580c] transition-colors py-2 px-4 rounded-lg"
                  class:bg-orange-50={isDashboardActive}
                  class:text-[#ea580c]={isDashboardActive}
                >
                  Tableau de bord
                </a>
              </li>
              <li>
                <a 
                  href="/creator/products" 
                  class="text-sm font-medium text-gray-700 hover:text-[#ea580c] transition-colors py-2 px-4 rounded-lg"
                  class:bg-orange-50={isProductsActive}
                  class:text-[#ea580c]={isProductsActive}
                >
                  Mes produits
                </a>
              </li>
              <li>
                <a 
                  href="/creator/orders" 
                  class="text-sm font-medium text-gray-700 hover:text-[#ea580c] transition-colors py-2 px-4 rounded-lg"
                  class:bg-orange-50={isOrdersActive}
                  class:text-[#ea580c]={isOrdersActive}
                >
                  Mes commandes
                </a>
              </li>
            </ul>
          </nav>
        {/if}
      </div>

      <!-- Contrôles de droite - Desktop -->
      {#if !isMobile}
        <div class="flex items-center space-x-4">

        {#if user}
            <!-- Utilisateur connecté - Menu profil -->
            <div class="relative">
              <button 
                bind:this={accountButtonRef}
                class="flex items-center space-x-2 text-gray-700 hover:text-[#ea580c] transition-colors p-1 rounded-full hover:bg-gray-100/50 cursor-pointer"
                on:click={toggleAccountMenu}
                aria-label="Menu utilisateur"
              >
                <!-- Avatar utilisateur -->
                <div class="w-5 h-5 rounded-full overflow-hidden flex-shrink-0 mr-1">
                  {#if userData?.avatar}
                    <img 
                      src={userData.avatar} 
                      alt="Avatar de {userData?.firstName} {userData?.lastName}"
                      class="w-full h-full object-cover"
                    />
                  {:else}
                    <div class="w-full h-full flex items-center justify-center text-white text-xs font-medium bg-gradient-to-br from-[#ea580c] to-orange-600">
                      {userData?.firstName?.[0]}{userData?.lastName?.[0]}
                    </div>
                  {/if}
                </div>
                <span class="text-sm font-medium pointer-events-none">{userData?.firstName}</span>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              <!-- Menu déroulant du profil utilisateur -->
              <Dropdown 
                isOpen={isAccountMenuOpen} 
                triggerRef={accountButtonRef} 
                useCustomPosition={true}
                width="w-56"
                alignment="right"
                on:close={() => isAccountMenuOpen = false}
              >
              <!-- En-tête du menu -->
              <div class="px-4 py-2 border-b border-gray-100">
                <p class="font-medium text-gray-900">{userData?.firstName} {userData?.lastName}</p>
                <p class="text-xs text-gray-500">{userData?.email}</p>
              </div>
              
              <!-- Options du menu selon le rôle -->
              {#if userData?.role === 'client'}
                <a href="/account" class="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors">
                  <div class="w-5 h-5 rounded-full overflow-hidden flex-shrink-0 mr-3">
                    {#if userData?.avatar}
                      <img 
                        src={userData.avatar} 
                        alt="Avatar de {userData?.firstName} {userData?.lastName}"
                        class="w-full h-full object-cover"
                      />
                    {:else}
                      <div class="w-full h-full flex items-center justify-center text-white text-xs font-medium bg-gradient-to-br from-[#ea580c] to-orange-600">
                        {userData?.firstName?.[0]}{userData?.lastName?.[0]}
                      </div>
                    {/if}
                  </div>
                  <span>Modifier mon compte</span>
                </a>
                <a href="/orders" class="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  <span>Mes commandes</span>
                </a>
                
              {:else if user.role === 'creator'}
                
                <a href="/creator/account" class="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors">
                  <div class="w-5 h-5 rounded-full overflow-hidden flex-shrink-0 mr-3">
                    {#if userData?.avatar}
                      <img 
                        src={userData.avatar} 
                        alt="Avatar de {userData?.firstName} {userData?.lastName}"
                        class="w-full h-full object-cover"
                      />
                    {:else}
                      <div class="w-full h-full flex items-center justify-center text-white text-xs font-medium bg-gradient-to-br from-[#ea580c] to-orange-600">
                        {userData?.firstName?.[0]}{userData?.lastName?.[0]}
                      </div>
                    {/if}
                  </div>
                  <span>Modifier mon compte</span>
                </a>
                <a href="/creator/subscription" class="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Mon abonnement</span>
                </a>
              {/if}
              
              <div class="border-t border-gray-100 my-1"></div>
              
              <button 
                class="flex w-full items-center px-4 py-2 text-red-600 hover:bg-red-50 transition-colors"
                on:click={handleLogout}
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>Déconnexion</span>
              </button>
              </Dropdown>
            </div>
            
            <!-- Utilisateur connecté - Bouton panier -->
            <CartButton
              {isCartOpen}
              {toggleCart}
              {user}
            />
          {:else}
            <!-- Utilisateur non connecté - Boutons de connexion -->
            <div class="flex items-center space-x-3">
              <a href="/auth" class="text-gray-600 hover:text-[#ea580c] transition-colors text-sm font-medium">
                Se connecter
              </a>
              <Button variant="primary" href="/auth/register" size="sm">
                Créer un compte
              </Button>
            </div>
            
            <!-- Utilisateur non connecté - Bouton panier -->
            <CartButton
              {isCartOpen}
              {toggleCart}
              {user}
            />
        {/if}
        </div>
      {/if}

      <!-- Boutons mobile - Visibles uniquement sur mobile -->
      {#if isMobile}
        <div class="flex items-center space-x-4">
          <!-- Bouton panier mobile -->
          <CartButton
            {isCartOpen}
            {toggleCart}
            {user}
          />
          
          <!-- Bouton menu mobile -->
          <div class="relative">
            <button
              bind:this={mobileMenuButtonRef}
              on:click={toggleMenu}
              class="p-2 text-gray-700 hover:text-[#ea580c] hover:bg-gray-100/50 transition-colors duration-200 rounded-full cursor-pointer w-10 h-10 flex items-center justify-center"
              aria-label="Toggle mobile menu"
            >
            {#if isMenuOpen}
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            {:else}
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            {/if}
            </button>
            </div>
        </div>
        
      {/if}
    </div>

    
            <!-- Menu mobile déroulant - Affiché uniquement sur mobile -->
            <Dropdown 
              isOpen={isMenuOpen && isMobile} 
              triggerRef={mobileMenuButtonRef} 
              useCustomPosition={true}
              width="w-80"
              alignment="right"
              on:close={() => isMenuOpen = false}
            >
      <div class="{user ? 'border-t border-gray-200/50' : ''} ">
        <div class="px-2 py-2">
          <div class="flex flex-col gap-4">
            
            <!-- Compte utilisateur sur mobile -->
        {#if user}
              <!-- Utilisateur connecté -->
              <div class="px-4 py-3 bg-gray-50 rounded-xl">
              <p class="font-medium text-gray-900">{user.firstName} {user.lastName}</p>
              <p class="text-sm text-gray-500">{user.email}</p>
            </div>
            
              <!-- Options selon le rôle -->
            {#if user.role === 'client'}
                <a href="/account" class="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors rounded-xl">
                  <div class="w-5 h-5 rounded-full overflow-hidden flex-shrink-0 mr-3">
                    {#if userData?.avatar}
                      <img 
                        src={userData.avatar} 
                        alt="Avatar de {userData?.firstName} {userData?.lastName}"
                        class="w-full h-full object-cover"
                      />
                    {:else}
                      <div class="w-full h-full flex items-center justify-center text-white text-xs font-medium bg-gradient-to-br from-[#ea580c] to-orange-600">
                        {userData?.firstName?.[0]}{userData?.lastName?.[0]}
                      </div>
                    {/if}
                  </div>
                  <span>Modifier mon compte</span>
                </a>
                <a href="/orders" class="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors rounded-xl">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  <span>Mes commandes</span>
                </a>
                
            {:else if user.role === 'creator'}
                <!-- Statistiques du créateur -->
                <a href="/creator/dashboard" class="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors rounded-xl">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                  <span>Tableau de bord</span>
                </a>
                <a href="/creator/products" class="flex items-center justify-between px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors rounded-xl">
                  <div class="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    <span>Mes produits</span>
                  </div>
                  {#if creatorStats}
                    <span class="bg-gray-100 text-gray-700 text-xs rounded-full px-2 py-1">{creatorStats.productsCount}</span>
                  {/if}
                </a>
                <a href="/creator/orders" class="flex items-center justify-between px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors rounded-xl">
                  <div class="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    <span>Mes commandes</span>
                  </div>
                  {#if creatorStats}
                    <span class="bg-gray-100 text-gray-700 text-xs rounded-full px-2 py-1">{creatorStats.ordersCount}</span>
                  {/if}
                </a>
                <a href="/creator/account" class="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors rounded-xl">
                  <div class="w-5 h-5 rounded-full overflow-hidden flex-shrink-0 mr-3">
                    {#if userData?.avatar}
                      <img 
                        src={userData.avatar} 
                        alt="Avatar de {userData?.firstName} {userData?.lastName}"
                        class="w-full h-full object-cover"
                      />
                    {:else}
                      <div class="w-full h-full flex items-center justify-center text-white text-xs font-medium bg-gradient-to-br from-[#ea580c] to-orange-600">
                        {userData?.firstName?.[0]}{userData?.lastName?.[0]}
                      </div>
                    {/if}
                  </div>
                  <span>Modifier mon compte</span>
                </a>
                <a href="/creator/subscription" class="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors rounded-xl">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Mon abonnement</span>
              </a>
            {/if}
            
            <button 
                class="flex w-full items-center px-4 py-3 text-red-600 hover:bg-red-50 transition-colors rounded-xl"
              on:click={handleLogout}
            >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>Déconnexion</span>
            </button>
        {:else}
              <!-- Utilisateur non connecté -->
              <div class="space-y-3 px-2">
            <Button variant="ghost" href="/auth" fullWidth>
              Se connecter
            </Button>
                <Button variant="primary" href="/auth/register" fullWidth>
                  Créer un compte
            </Button>
          </div>
        {/if}
          </div>
        </div>
      </div>
    </Dropdown>
  </div>
</header>

<!-- Overlay pour fermer les menus en cliquant à l'extérieur -->
{#if isMenuOpen || isAccountMenuOpen}
  <div 
    class="fixed inset-0 z-40"
    on:click={closeMenus}
    on:keydown={(e) => e.key === 'Escape' && closeMenus()}
    role="button"
    tabindex="0"
    aria-label="Fermer le menu"
  ></div>
{/if}

<!-- Espace pour compenser la hauteur du header fixe -->
<div class="h-16"></div>