<script lang="ts">
  // Composant Badge réutilisable - KPSULL Design System
  
  export let variant: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' = 'primary';
  export let size: 'sm' | 'md' | 'lg' = 'md';
  export let rounded = true;
  export let removable = false;
  
  // Classes de base avec design KPSULL
  const baseClasses = 'inline-flex items-center font-medium transition-all duration-200';
  
  // Variantes de couleur
  const variantClasses = {
    primary: 'bg-[#ea580c] text-white',
    secondary: 'bg-gray-100 text-gray-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-amber-100 text-amber-800',
    danger: 'bg-red-100 text-red-800',
    info: 'bg-blue-100 text-blue-800'
  };
  
  // Tailles
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };
  
  $: classes = [
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    rounded ? 'rounded-full' : 'rounded-lg'
  ].filter(Boolean).join(' ');
  
  function handleRemove() {
    // Émettre l'événement de suppression
    if (removable) {
      // dispatch custom event
    }
  }
</script>

<span class={classes}>
  <slot />
  
  {#if removable}
    <button 
      class="ml-2 hover:opacity-70 transition-opacity"
      on:click={handleRemove}
      aria-label="Supprimer"
    >
      ✕
    </button>
  {/if}
</span>
