<script lang="ts">
  // Composant Toast pour les notifications - KPSULL Design System
  import { onMount } from 'svelte';
  
  export let type: 'success' | 'error' | 'warning' | 'info' = 'info';
  export let message: string;
  export let duration = 5000; // Durée en ms (0 = persistant)
  export let dismissible = true;
  export let visible = true;
  
  let toastElement: HTMLDivElement;
  
  // Configuration des types
  const typeConfig = {
    success: {
      icon: '✅',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-800',
      iconColor: 'text-green-500'
    },
    error: {
      icon: '❌',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-800',
      iconColor: 'text-red-500'
    },
    warning: {
      icon: '⚠️',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      textColor: 'text-amber-800',
      iconColor: 'text-amber-500'
    },
    info: {
      icon: 'ℹ️',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-800',
      iconColor: 'text-blue-500'
    }
  };
  
  $: config = typeConfig[type];
  
  function dismiss() {
    visible = false;
  }
  
  onMount(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        dismiss();
      }, duration);
      
      return () => clearTimeout(timer);
    }
  });
</script>

{#if visible}
  <div 
    bind:this={toastElement}
    class="fixed top-4 right-4 z-50 max-w-sm w-full transition-all duration-300 transform {visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}"
    role="alert"
    aria-live="polite"
  >
    <div class="p-4 rounded-2xl border shadow-lg {config.bgColor} {config.borderColor}">
      <div class="flex items-start space-x-3">
        <!-- Icône -->
        <div class="flex-shrink-0 {config.iconColor}">
          <span class="text-lg">{config.icon}</span>
        </div>
        
        <!-- Contenu -->
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium {config.textColor}">
            {message}
          </p>
        </div>
        
        <!-- Bouton de fermeture -->
        {#if dismissible}
          <button 
            class="flex-shrink-0 p-1 hover:opacity-70 transition-opacity {config.textColor}"
            on:click={dismiss}
            aria-label="Fermer la notification"
          >
            <span class="text-sm">✕</span>
          </button>
        {/if}
      </div>
    </div>
  </div>
{/if}
