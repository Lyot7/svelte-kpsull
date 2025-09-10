<script lang="ts">
  import Button from './Button.svelte';
  
  // Props
  export let cartItems: any[] = [];
  export let cartTotal: number = 0;
  export let isCartOpen: boolean = false;
  export let toggleCart: () => void;
  export let increaseQuantity: (id: string) => void;
  export let decreaseQuantity: (id: string) => void;
  export let removeFromCart: (id: string) => void;
</script>

<div class="relative">
  <button 
    class="flex items-center space-x-1 text-gray-700 hover:text-[#ea580c] transition-colors p-2 rounded-full hover:bg-gray-100/50 relative"
    on:click={toggleCart}
    aria-label="Panier"
  >
    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
    <span class="absolute -top-1 -right-1 bg-[#ea580c] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
      {cartItems.reduce((total, item) => total + item.quantity, 0)}
    </span>
  </button>
  
  <!-- Menu déroulant du panier -->
  {#if isCartOpen}
    <div class="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-lg border border-gray-100 py-2 z-50">
      <div class="px-4 py-2 border-b border-gray-100">
        <p class="font-medium text-gray-900">Votre panier</p>
      </div>
      
      {#if cartItems.length > 0}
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
                  {item.price * item.quantity}€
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
            <span class="text-sm font-bold text-gray-900">{cartTotal}€</span>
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
    </div>
  {/if}
</div>
