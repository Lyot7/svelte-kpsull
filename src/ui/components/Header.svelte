<script lang="ts">
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import Button from './Button.svelte';
  
  // Props
  export let user: any = null; // User de la session
  
  let isMenuOpen = false;
  let isAccountMenuOpen = false;
  
  function toggleMenu() {
    isMenuOpen = !isMenuOpen;
  }
  
  function toggleAccountMenu() {
    isAccountMenuOpen = !isAccountMenuOpen;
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

<header class="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="flex items-center justify-between h-16">
      
      <!-- Logo et nom KPSULL -->
      <div class="flex items-center">
        <a href="/" class="flex items-center space-x-3" on:click={closeMenus}>
          <div class="w-8 h-8 bg-[#ea580c] rounded-lg flex items-center justify-center">
            <span class="text-white font-bold text-lg">K</span>
          </div>
          <span class="font-asimovian text-xl font-bold text-gray-900">KPSULL</span>
        </a>
      </div>

      <!-- Navigation desktop -->
      <nav class="hidden md:flex items-center space-x-6">
        {#if user}
          <!-- Utilisateur connecté -->
          {#if user.role === 'client'}
            <!-- Menu client -->
            <div class="relative">
              <button 
                class="flex items-center space-x-2 text-gray-700 hover:text-[#ea580c] transition-colors"
                on:click={toggleAccountMenu}
              >
                <span>👤</span>
                <span>{user.firstName}</span>
                <span class="text-xs">▼</span>
              </button>
              
              {#if isAccountMenuOpen}
                <div class="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-lg border border-gray-200 py-2 z-50">
                  <a href="/account" class="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors">
                    Modifier mon compte
                  </a>
                  <a href="/orders" class="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors">
                    Mes commandes
                  </a>
                  <a href="/cart" class="flex px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors items-center justify-between">
                    <span>Panier</span>
                    <span class="bg-[#ea580c] text-white text-xs rounded-full px-2 py-1">0</span>
                  </a>
                  <hr class="my-2" />
                  <button 
                    class="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 transition-colors"
                    on:click={handleLogout}
                  >
                    Déconnexion
                  </button>
                </div>
              {/if}
            </div>
          {:else if user.role === 'creator'}
            <!-- Menu créateur -->
            <a href="/creator/dashboard" class="text-gray-700 hover:text-[#ea580c] transition-colors">
              Dashboard
            </a>
            <a href="/creator/products" class="text-gray-700 hover:text-[#ea580c] transition-colors">
              Mes produits
            </a>
            <div class="relative">
              <button 
                class="flex items-center space-x-2 text-gray-700 hover:text-[#ea580c] transition-colors"
                on:click={toggleAccountMenu}
              >
                <span>👤</span>
                <span>{user.firstName}</span>
                <span class="text-xs">▼</span>
              </button>
              
              {#if isAccountMenuOpen}
                <div class="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-lg border border-gray-200 py-2 z-50">
                  <a href="/creator/account" class="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors">
                    Modifier mon compte
                  </a>
                  <a href="/creator/subscription" class="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors">
                    Mon abonnement
                  </a>
                  <hr class="my-2" />
                  <button 
                    class="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 transition-colors"
                    on:click={handleLogout}
                  >
                    Déconnexion
                  </button>
                </div>
              {/if}
            </div>
          {/if}
        {:else}
          <!-- Utilisateur non connecté -->
          <Button variant="ghost" href="/auth">
            Se connecter
          </Button>
          <Button variant="primary" href="/auth/creator">
            Vendre mes créations
          </Button>
        {/if}
      </nav>

      <!-- Menu mobile -->
      <div class="md:hidden">
        <button
          class="text-gray-700 hover:text-[#ea580c] transition-colors"
          on:click={toggleMenu}
        >
          <span class="text-2xl">☰</span>
        </button>
      </div>
    </div>

    <!-- Menu mobile déroulé -->
    {#if isMenuOpen}
      <div class="md:hidden border-t border-gray-200 py-4">
        {#if user}
          <div class="space-y-3">
            <div class="px-4 py-2 bg-gray-50 rounded-2xl">
              <p class="font-medium text-gray-900">{user.firstName} {user.lastName}</p>
              <p class="text-sm text-gray-500">{user.email}</p>
            </div>
            
            {#if user.role === 'client'}
              <a href="/account" class="block px-4 py-2 text-gray-700 hover:text-[#ea580c] transition-colors">
                Modifier mon compte
              </a>
              <a href="/orders" class="block px-4 py-2 text-gray-700 hover:text-[#ea580c] transition-colors">
                Mes commandes
              </a>
              <a href="/cart" class="block px-4 py-2 text-gray-700 hover:text-[#ea580c] transition-colors">
                Panier
              </a>
            {:else if user.role === 'creator'}
              <a href="/creator/dashboard" class="block px-4 py-2 text-gray-700 hover:text-[#ea580c] transition-colors">
                Dashboard
              </a>
              <a href="/creator/products" class="block px-4 py-2 text-gray-700 hover:text-[#ea580c] transition-colors">
                Mes produits
              </a>
              <a href="/creator/account" class="block px-4 py-2 text-gray-700 hover:text-[#ea580c] transition-colors">
                Modifier mon compte
              </a>
              <a href="/creator/subscription" class="block px-4 py-2 text-gray-700 hover:text-[#ea580c] transition-colors">
                Mon abonnement
              </a>
            {/if}
            
            <button 
              class="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 transition-colors rounded-2xl"
              on:click={handleLogout}
            >
              Déconnexion
            </button>
          </div>
        {:else}
          <div class="space-y-3">
            <Button variant="ghost" href="/auth" fullWidth>
              Se connecter
            </Button>
            <Button variant="primary" href="/auth/creator" fullWidth>
              Vendre mes créations
            </Button>
          </div>
        {/if}
      </div>
    {/if}
  </div>
</header>

<!-- Overlay pour fermer les menus en cliquant à l'extérieur -->
{#if isMenuOpen || isAccountMenuOpen}
  <div 
    class="fixed inset-0 z-40 bg-black bg-opacity-25"
    on:click={closeMenus}
    on:keydown={(e) => e.key === 'Escape' && closeMenus()}
    role="button"
    tabindex="0"
    aria-label="Fermer le menu"
  ></div>
{/if}
