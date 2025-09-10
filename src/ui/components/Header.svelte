<script lang="ts">
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import Button from './Button.svelte';
  import CartButton from './CartButton.svelte';
  import { onMount } from 'svelte';
  
  import { writable } from 'svelte/store';
  
  // Props
  export let user: any = null; // User de la session
  
  // Store pour le panier
  const cartStore = writable<CartItem[]>([]);
  let cartItems: CartItem[] = [];
  let cartTotal = 0;
  let isCartOpen = false;
  
  // Interface pour les éléments du panier
  interface CartItem {
    id: string;
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    stock: number;
  }
  
  // Charger le panier depuis le localStorage ou l'API
  onMount(() => {
    // Si l'utilisateur est connecté, charger depuis l'API
    if (user) {
      fetch('/api/cart')
        .then(response => {
          if (response.ok) {
            return response.json();
          }
          throw new Error('Erreur lors du chargement du panier');
        })
        .then(data => {
          cartStore.set(data.items);
        })
        .catch(error => {
          console.error('Erreur lors du chargement du panier:', error);
        });
    } else {
      // Sinon, charger depuis localStorage
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        try {
          cartStore.set(JSON.parse(savedCart));
        } catch (e) {
          console.error('Erreur lors du chargement du panier local:', e);
        }
      }
    }
    
    // S'abonner aux changements du panier
    const unsubscribe = cartStore.subscribe(items => {
      cartItems = items;
      cartTotal = items.reduce((total, item) => total + (item.price * item.quantity), 0);
      
      // Sauvegarder dans localStorage si non connecté
      if (!user) {
        localStorage.setItem('cart', JSON.stringify(items));
      }
    });
    
    // Initialiser avec un panier vide
    cartStore.set([]);
    
    return unsubscribe;
  });
  
  function toggleCart() {
    isCartOpen = !isCartOpen;
    if (isCartOpen) {
      isMenuOpen = false;
      isAccountMenuOpen = false;
    }
  }
  
  // Fonctions pour gérer la quantité
  function increaseQuantity(id: string) {
    cartStore.update(items => {
      return items.map(item => {
        if (item.id === id && item.quantity < item.stock) {
          return { ...item, quantity: item.quantity + 1 };
        }
        return item;
      });
    });
    
    // Si connecté, mettre à jour via API
    if (user) {
      updateCartItemQuantity(id, cartItems.find(item => item.id === id)?.quantity || 0);
    }
  }
  
  function decreaseQuantity(id: string) {
    cartStore.update(items => {
      return items.map(item => {
        if (item.id === id && item.quantity > 1) {
          return { ...item, quantity: item.quantity - 1 };
        }
        return item;
      });
    });
    
    // Si connecté, mettre à jour via API
    if (user) {
      updateCartItemQuantity(id, cartItems.find(item => item.id === id)?.quantity || 0);
    }
  }
  
  function removeFromCart(id: string) {
    cartStore.update(items => items.filter(item => item.id !== id));
    
    // Si connecté, supprimer via API
    if (user) {
      fetch(`/api/cart/items/${id}`, { method: 'DELETE' })
        .catch(error => console.error('Erreur lors de la suppression du produit:', error));
    }
  }
  
  async function updateCartItemQuantity(id: string, quantity: number) {
    try {
      await fetch(`/api/cart/items/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity })
      });
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la quantité:', error);
    }
  }
  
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
  
  // Vérifier si l'écran est mobile
  function checkMobile() {
    isMobile = window.innerWidth < 768;
  }
  
  onMount(() => {
    // Ajouter les écouteurs d'événements
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', checkMobile);
    
    // Vérifier la taille initiale
    checkMobile();
    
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
    // Appel à l'API de déconnexion
    await fetch('/api/auth/logout', { method: 'POST' });
    goto('/');
    closeMenus();
  }
</script>

<header class="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md transition-transform duration-300 {isHeaderVisible ? 'translate-y-0' : '-translate-y-[200%]'} rounded-full mx-4 my-4 px-4 shadow-sm">
  <div class="max-w-7xl mx-auto">
    <div class="flex items-center justify-between h-14">
      
      <!-- Logo et nom KPSULL -->
      <div class="flex items-center">
        <a href="/" class="flex items-center space-x-2" on:click={closeMenus}>
          <div class="w-6 h-6 flex items-center justify-center">
            <img src="/svelte-logo.svg" alt="Logo KPSULL" class="w-full h-full" />
          </div>
          <span class="font-asimovian text-lg font-bold text-gray-900">KPSULL</span>
        </a>
      </div>

      <!-- Contrôles de droite - Desktop -->
      {#if !isMobile}
        <div class="flex items-center space-x-4">

        {#if user}
            <!-- Utilisateur connecté - Menu profil -->
            <div class="relative">
              <button 
                class="flex items-center space-x-2 text-gray-700 hover:text-[#ea580c] transition-colors p-1 rounded-full hover:bg-gray-100/50"
                on:click={toggleAccountMenu}
                aria-label="Menu utilisateur"
              >
                <span class="text-sm">👤</span>
                <span class="text-sm font-medium">{user.firstName}</span>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            
            <!-- Utilisateur connecté - Bouton panier -->
            <CartButton
              {cartItems}
              {cartTotal}
              {isCartOpen}
              {toggleCart}
              {increaseQuantity}
              {decreaseQuantity}
              {removeFromCart}
            />
              
              {#if isAccountMenuOpen}
                <div class="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-lg border border-gray-100 py-2 z-50">
                  <!-- En-tête du menu -->
                  <div class="px-4 py-2 border-b border-gray-100">
                    <p class="font-medium text-gray-900">{user.firstName} {user.lastName}</p>
                    <p class="text-xs text-gray-500">{user.email}</p>
                  </div>
                  
                  <!-- Options du menu selon le rôle -->
                  {#if user.role === 'client'}
                    <a href="/account" class="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span>Mon compte</span>
                    </a>
                    <a href="/orders" class="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                      <span>Mes commandes</span>
                    </a>
                    <a href="/cart" class="flex items-center justify-between px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors">
                      <div class="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    <span>Panier</span>
                      </div>
                    <span class="bg-[#ea580c] text-white text-xs rounded-full px-2 py-1">0</span>
                  </a>
          {:else if user.role === 'creator'}
                    <a href="/creator/dashboard" class="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                      <span>Dashboard</span>
                    </a>
                    <a href="/creator/products" class="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                      <span>Mes produits</span>
                    </a>
                    <a href="/creator/account" class="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span>Mon compte</span>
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
                </div>
              {/if}
            </div>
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
              {cartItems}
              {cartTotal}
              {isCartOpen}
              {toggleCart}
              {increaseQuantity}
              {decreaseQuantity}
              {removeFromCart}
            />
        {/if}
        </div>
      {/if}

      <!-- Boutons mobile - Visibles uniquement sur mobile -->
      {#if isMobile}
        <div class="flex items-center space-x-4">
          <!-- Bouton panier mobile -->
          <CartButton
            {cartItems}
            {cartTotal}
            {isCartOpen}
            {toggleCart}
            {increaseQuantity}
            {decreaseQuantity}
            {removeFromCart}
          />
          
          <!-- Bouton menu mobile -->
          <button
            on:click={toggleMenu}
            class="block p-2 text-gray-700 hover:text-[#ea580c] hover:bg-gray-100/50 transition-colors duration-200 rounded-full"
            aria-label="Toggle mobile menu"
          >
            {#if isMenuOpen}
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            {:else}
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            {/if}
          </button>
        </div>
      {/if}
    </div>

    
    <!-- Menu mobile déroulant - Affiché uniquement sur mobile -->
    {#if isMenuOpen && isMobile}
      <div class="block border-t border-gray-200/50 bg-white/95 backdrop-blur-md py-4">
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
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>Mon compte</span>
                </a>
                <a href="/orders" class="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors rounded-xl">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  <span>Mes commandes</span>
                </a>
                <a href="/cart" class="flex items-center justify-between px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors rounded-xl">
                  <div class="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span>Panier</span>
                  </div>
                  <span class="bg-[#ea580c] text-white text-xs rounded-full px-2 py-1">0</span>
              </a>
            {:else if user.role === 'creator'}
                <a href="/creator/dashboard" class="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors rounded-xl">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                  <span>Dashboard</span>
                </a>
                <a href="/creator/products" class="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors rounded-xl">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  <span>Mes produits</span>
                </a>
                <a href="/creator/account" class="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors rounded-xl">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>Mon compte</span>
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
    {/if}
  </div>
</header>

<!-- Overlay pour fermer les menus en cliquant à l'extérieur -->
{#if isMenuOpen || isAccountMenuOpen}
  <div 
    class="fixed inset-0 z-40 bg-black/25 backdrop-blur-sm"
    on:click={closeMenus}
    on:keydown={(e) => e.key === 'Escape' && closeMenus()}
    role="button"
    tabindex="0"
    aria-label="Fermer le menu"
  ></div>
{/if}

<!-- Espace pour compenser la hauteur du header fixe -->
<div class="h-24"></div>