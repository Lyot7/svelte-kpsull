<script lang="ts">
  // Composant Modal réutilisable - KPSULL Design System
  import Button from './Button.svelte';
  
  export let open = false;
  export let title = '';
  export let size: 'sm' | 'md' | 'lg' | 'xl' | 'full' = 'md';
  export let closable = true;
  export let persistent = false; // Ne se ferme pas en cliquant à l'extérieur
  
  // Tailles de modal
  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-full mx-4'
  };
  
  function closeModal() {
    if (closable) {
      open = false;
    }
  }
  
  function handleOverlayClick(event: MouseEvent) {
    if (!persistent && event.target === event.currentTarget) {
      closeModal();
    }
  }
  
  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && closable) {
      closeModal();
    }
  }
</script>

{#if open}
  <!-- Overlay -->
  <div 
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm"
    on:click={handleOverlayClick}
    on:keydown={handleKeydown}
    role="dialog"
    aria-modal="true"
    aria-labelledby={title ? 'modal-title' : undefined}
  >
    <!-- Modal container -->
    <div 
      class="relative w-full {sizeClasses[size]} bg-white rounded-2xl shadow-2xl transform transition-all duration-200 max-h-[90vh] overflow-hidden"
      role="document"
    >
      
      <!-- Header -->
      {#if title || closable}
        <div class="flex items-center justify-between p-6 border-b border-gray-200">
          {#if title}
            <h2 id="modal-title" class="text-xl font-semibold text-gray-900">
              {title}
            </h2>
          {:else}
            <div></div>
          {/if}
          
          {#if closable}
            <button 
              class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all duration-200"
              on:click={closeModal}
              aria-label="Fermer"
            >
              <span class="text-xl">✕</span>
            </button>
          {/if}
        </div>
      {/if}
      
      <!-- Content -->
      <div class="overflow-y-auto max-h-[70vh]">
        <slot />
      </div>
      
      <!-- Footer (slot) -->
      <slot name="footer" />
    </div>
  </div>
{/if}
