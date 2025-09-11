<script lang="ts">
  import { onMount, createEventDispatcher } from 'svelte';
  
  // Props
  export let isOpen = false;
  export let width = "w-80"; // Largeur du dropdown (classe Tailwind)
  export let zIndex = "z-50"; // z-index du dropdown
  export let position = "right-0 top-20"; // Position par défaut (classes Tailwind)
  export let useCustomPosition = false; // Si true, utilise le positionnement JS au lieu des classes
  export let alignment = "right"; // Alignement du dropdown (right, left, center)
  
  // Références pour le positionnement
  export let triggerRef: HTMLElement | null = null; // Référence au bouton déclencheur
  let dropdownRef: HTMLElement;
  let dropdownContainer: HTMLElement;
  
  // Dispatch d'événements
  const dispatch = createEventDispatcher();
  
  // Calculer la position du dropdown
  function updatePosition() {
    if (!useCustomPosition || !triggerRef || !dropdownRef || !isOpen) return;
    
    // Utiliser position: absolute pour une meilleure stabilité
    dropdownContainer.style.position = 'relative';
    dropdownRef.style.position = 'absolute';
    dropdownRef.style.top = '100%'; // Juste en dessous du bouton
    dropdownRef.style.marginTop = '8px';
    
    // Alignement en fonction de la propriété alignment
    if (alignment === 'right') {
      dropdownRef.style.right = '0';
      dropdownRef.style.left = 'auto';
    } else if (alignment === 'left') {
      dropdownRef.style.left = '0';
      dropdownRef.style.right = 'auto';
    } else if (alignment === 'center') {
      const dropdownWidth = dropdownRef.offsetWidth;
      const buttonWidth = triggerRef.offsetWidth;
      dropdownRef.style.left = `${(buttonWidth / 2) - (dropdownWidth / 2)}px`;
      dropdownRef.style.right = 'auto';
    }
    
    dropdownRef.style.zIndex = '100';
  }
  
  // Mettre à jour la position lors de l'ouverture du dropdown
  $: if (isOpen && useCustomPosition) {
    setTimeout(updatePosition, 0);
  }
  
  // Fermer le dropdown lors d'un clic en dehors
  function handleClickOutside(event: MouseEvent) {
    if (isOpen && dropdownRef && !dropdownRef.contains(event.target as Node) && 
        triggerRef && !triggerRef.contains(event.target as Node)) {
      dispatch('close');
    }
  }
  
  onMount(() => {
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  });
</script>

<div bind:this={dropdownContainer} class="relative">
  {#if isOpen}
    <div 
      bind:this={dropdownRef} 
      class="{width} bg-white rounded-2xl shadow-lg border border-gray-100 py-2 {zIndex} {useCustomPosition ? '' : position}"
    >
      <slot></slot>
    </div>
  {/if}
</div>