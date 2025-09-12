<script lang="ts">
  import { getValidImageUrl } from '$lib/utils/image-helpers';
  
  // Props
  export let src: string | null | undefined;
  export let alt: string = '';
  export let fallbackText: string = 'Image non disponible';
  export let className: string = '';
  export let showFallbackIcon: boolean = true;
  export let fallbackIconSize: string = 'h-12 w-12';
  
  // État de l'image
  let imageError = false;
  
  // URL normalisée de l'image
  $: imageUrl = getValidImageUrl(src);
  
  // Fonction pour gérer les erreurs de chargement d'image
  function handleImageError() {
    imageError = true;
  }
  
  // Réinitialiser l'état d'erreur quand l'image change
  $: if (imageUrl) {
    imageError = false;
  }
</script>

{#if imageError}
  <!-- Image de fallback en cas d'erreur -->
  <div class="w-full h-full flex items-center justify-center bg-gray-100 {className}">
    <div class="text-center text-gray-400">
      {#if showFallbackIcon}
        <svg xmlns="http://www.w3.org/2000/svg" class="{fallbackIconSize} mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      {/if}
      <p class="text-sm">{fallbackText}</p>
    </div>
  </div>
{:else}
  <img 
    src={imageUrl} 
    {alt}
    class="w-full h-full object-cover {className}"
    loading="lazy"
    on:error={handleImageError}
  />
{/if}
