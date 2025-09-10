<script lang="ts">
  // Composant FilterPill pour les filtres dynamiques - KPSULL Design System
  
  export let label: string;
  export let active = false;
  export let removable = false;
  export const value: any = null; // Changed to const as it's not used internally
  export let count: number | undefined = undefined;
  
  function handleClick() {
    active = !active;
    // Émettre l'événement de changement
  }
  
  function handleRemove(event: Event) {
    event.stopPropagation();
    removable = false;
    active = false;
    // Émettre l'événement de suppression
  }
</script>

<button
  class="inline-flex items-center justify-between w-full space-x-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border {active 
    ? 'bg-[#ea580c] text-white border-[#ea580c] shadow-sm' 
    : 'bg-white text-gray-700 border-gray-300 hover:border-[#ea580c] hover:text-[#ea580c]'
  }"
  on:click={handleClick}
>
  <span>{label}</span>
  
  {#if count !== undefined}
    <span class="text-xs {active ? 'text-white' : 'text-gray-500'}">
      ({count})
    </span>
  {/if}
  
  {#if removable && active}
    <span 
      role="button"
      tabindex="0"
      class="ml-1 hover:opacity-70 transition-opacity cursor-pointer"
      on:click|stopPropagation={handleRemove}
      on:keydown={(e) => e.key === 'Enter' && handleRemove(e)}
      aria-label="Supprimer le filtre"
    >
      <span class="text-xs">✕</span>
    </span>
  {/if}
</button>
