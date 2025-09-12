<script lang="ts">
  // Composant Button réutilisable - KPSULL Design System
  
  export let variant: 'primary' | 'secondary' | 'ghost' | 'danger' = 'primary';
  export let size: 'sm' | 'md' | 'lg' = 'md';
  export let disabled = false;
  export let loading = false;
  export let type: 'button' | 'submit' | 'reset' = 'button';
  export let href: string | undefined = undefined;
  export let target: string | undefined = undefined;
  export let icon: string | undefined = undefined;
  export let iconPosition: 'left' | 'right' = 'left';
  export let fullWidth = false;
  export let className: string = '';
  
  // Classes de base avec design KPSULL
  const baseClasses = 'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl';
  
  // Variantes de couleur selon les spécifications KPSULL
  const variantClasses = {
    primary: 'bg-[#ea580c] hover:bg-[#dc2626] text-white focus:ring-[#ea580c]',
    secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-900 focus:ring-gray-500',
    ghost: 'bg-transparent hover:bg-gray-100 text-gray-900 focus:ring-gray-500',
    danger: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500'
  };
  
  // Tailles
  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2.5 text-base',
    lg: 'px-6 py-3 text-lg'
  };
  
  $: classes = [
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    fullWidth ? 'w-full' : '',
    loading ? 'cursor-wait' : '',
    className
  ].filter(Boolean).join(' ');
</script>

{#if href}
  <a 
    {href} 
    {target}
    class={classes}
    class:opacity-50={disabled}
    aria-disabled={disabled}
    role="button"
  >
    {#if loading}
      <svg class="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
    {:else if icon && iconPosition === 'left'}
      <span class="mr-2">{icon}</span>
    {/if}
    
    <slot />
    
    {#if icon && iconPosition === 'right' && !loading}
      <span class="ml-2">{icon}</span>
    {/if}
  </a>
{:else}
  <button 
    {type}
    {disabled}
    class={classes}
    class:cursor-wait={loading}
    on:click
    on:focus
    on:blur
  >
    {#if loading}
      <svg class="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
    {:else if icon && iconPosition === 'left'}
      <span class="mr-2">{icon}</span>
    {/if}
    
    <slot />
    
    {#if icon && iconPosition === 'right' && !loading}
      <span class="ml-2">{icon}</span>
    {/if}
  </button>
{/if}
