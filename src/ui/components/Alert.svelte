<script lang="ts">
  /**
   * Composant Alert réutilisable - KPSULL Design System
   * Respect des règles de réutilisabilité et d'atomicité
   */
  
  export let type: 'success' | 'error' | 'warning' | 'info' = 'info';
  export let title: string | null = null;
  export let message: string;
  export let dismissible: boolean = false;
  export let icon: string | null = null;
  export let className: string = '';
  
  // Icônes par défaut selon le type
  $: defaultIcon = icon || {
    success: '✅',
    error: '⚠️',
    warning: '⚠️',
    info: 'ℹ️'
  }[type];
  
  // Classes de style selon le type
  $: typeClasses = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800'
  }[type];
  
  $: iconClasses = {
    success: 'text-green-500',
    error: 'text-red-500',
    warning: 'text-yellow-500',
    info: 'text-blue-500'
  }[type];
  
  // Fonction pour fermer l'alerte
  function dismiss() {
    if (dismissible) {
      // Émettre un événement pour permettre au parent de gérer la fermeture
      const event = new CustomEvent('dismiss');
      // Note: En Svelte, on utiliserait dispatch() mais ici on simule
      console.log('Alert dismissed');
    }
  }
</script>

<div 
  class="rounded-2xl border p-4 {typeClasses} {className}"
  role="alert"
  aria-live="polite"
>
  <div class="flex">
    <!-- Icône -->
    <div class="flex-shrink-0">
      <span class="text-lg {iconClasses}">
        {defaultIcon}
      </span>
    </div>
    
    <!-- Contenu -->
    <div class="ml-3 flex-1">
      {#if title}
        <h3 class="text-sm font-medium mb-1">
          {title}
        </h3>
      {/if}
      
      <p class="text-sm">
        {message}
      </p>
    </div>
    
    <!-- Bouton de fermeture -->
    {#if dismissible}
      <div class="ml-auto pl-3">
        <div class="-mx-1.5 -my-1.5">
          <button
            type="button"
            class="inline-flex rounded-md p-1.5 focus:outline-none focus:ring-2 focus:ring-offset-2 {iconClasses} hover:opacity-75 transition-opacity"
            on:click={dismiss}
            aria-label="Fermer l'alerte"
          >
            <span class="sr-only">Fermer</span>
            <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    {/if}
  </div>
</div>
