<script lang="ts">
  import Button from './Button.svelte';
  import Dropdown from './Dropdown.svelte';
  import { cartStore, calculateCartTotal, countCartItems } from '../stores/cartStore';
  import { onMount } from 'svelte';
  
  // Props
  export let isCartOpen: boolean = false;
  export let toggleCart: () => void;
  export let user: any = null;
  
  // État local du panier
  let cartItems: any[] = [];
  let cartTotal: number = 0;
  
  // S'abonner au store du panier
  onMount(() => {
    // Le panier est déjà chargé par le store au démarrage
    // Juste s'abonner aux changements
    const unsubscribe = cartStore.subscribe(items => {
      cartItems = items;
      cartTotal = calculateCartTotal(items);
    });
    
    return unsubscribe;
  });
  
  // Référence au bouton pour le dropdown
  let buttonRef: HTMLElement;
  
  // Fermer le dropdown
  function closeCart() {
    if (isCartOpen) toggleCart();
  }
  
  // Fonctions pour gérer le panier
  function increaseQuantity(id: string) {
    const updatedCart = cartStore.increaseQuantity(id);
    
    // Si connecté, mettre à jour via API
    if (user) {
      const item = updatedCart.find(item => item.id === id);
      if (item) {
        cartStore.updateQuantityAPI(id, item.quantity);
      }
    }
  }
  
  function decreaseQuantity(id: string) {
    const updatedCart = cartStore.decreaseQuantity(id);
    
    // Si connecté, mettre à jour via API
    if (user) {
      const item = updatedCart.find(item => item.id === id);
      if (item) {
        cartStore.updateQuantityAPI(id, item.quantity);
      }
    }
  }
  
  function removeFromCart(id: string) {
    // Si connecté, supprimer via API d'abord
    if (user) {
      cartStore.removeItemAPI(id);
    } else {
      // Si pas connecté, supprimer seulement du store local
      cartStore.removeItem(id);
    }
  }
</script>

<div class="relative">
  <button 
    bind:this={buttonRef}
    class="flex items-center space-x-1 text-gray-700 hover:text-[#ea580c] transition-colors p-2 rounded-full hover:bg-gray-100/50 relative cursor-pointer w-10 h-10 justify-center"
    on:click={toggleCart}
    aria-label="Panier"
  >
    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
    <span class="absolute -top-1 -right-1 bg-[#ea580c] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center pointer-events-none">
      {countCartItems(cartItems)}
    </span>
  </button>

  <!-- Menu déroulant du panier -->
  <Dropdown 
    isOpen={isCartOpen} 
    triggerRef={buttonRef} 
    useCustomPosition={true}
    width="w-80"
    alignment="right"
    on:close={closeCart}
  >
    {#if cartItems.length > 0}
      <div class="px-4 py-2 border-b border-gray-100">
        <p class="font-medium text-gray-900">Votre panier</p>
      </div>
      
      <div class="max-h-60 overflow-y-auto py-2">
        {#each cartItems as item}
          <div class="flex items-center px-4 py-2 hover:bg-gray-50">
            <div class="w-12 h-12 bg-gray-100 rounded-lg mr-3 overflow-hidden">
              <img src={item.image || '/placeholder.jpg'} alt={item.name} class="w-full h-full object-cover" />
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 truncate">{item.name}</p>
              <div class="flex items-center mt-1">
                <!-- Contrôles de quantité -->
                <div class="flex items-center border border-gray-200 rounded-lg">
                  <button 
                    class="px-2 py-1 text-gray-500 hover:text-[#ea580c] disabled:opacity-50"
                    on:click={() => decreaseQuantity(item.id)}
                    disabled={item.quantity <= 1}
                    aria-label="Diminuer la quantité"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
                    </svg>
                  </button>
                  <span class="px-2 text-xs font-medium">{item.quantity}</span>
                  <button 
                    class="px-2 py-1 text-gray-500 hover:text-[#ea580c] disabled:opacity-50"
                    on:click={() => increaseQuantity(item.id)}
                    disabled={item.quantity >= item.stock}
                    aria-label="Augmenter la quantité"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                    </svg>
                  </button>
                </div>
                <span class="text-xs text-gray-500 ml-2">{item.price}€</span>
              </div>
            </div>
            <div class="flex flex-col items-end">
              <div class="text-sm font-medium text-gray-900">
                {(item.price * item.quantity).toFixed(2)}€
              </div>
              <button 
                class="text-xs text-red-500 hover:text-red-700 mt-1"
                on:click={() => removeFromCart(item.id)}
                aria-label="Supprimer du panier"
              >
                Supprimer
              </button>
            </div>
          </div>
        {/each}
      </div>
      
      <div class="border-t border-gray-100 px-4 py-3">
        <div class="flex justify-between items-center mb-4">
          <span class="text-sm font-medium text-gray-700">Total</span>
          <span class="text-sm font-bold text-gray-900">{cartTotal.toFixed(2)}€</span>
        </div>
        <Button variant="primary" href="/cart/checkout" fullWidth>
          Acheter
        </Button>
      </div>
    {:else}
      <div class="py-8 text-center">
        <p class="text-gray-500">Votre panier est vide</p>
      </div>
    {/if}
  </Dropdown>
</div>