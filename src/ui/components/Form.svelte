<script lang="ts">
  /**
   * Composant Form réutilisable - KPSULL Design System
   * Centralise la logique commune des formulaires
   */
  
  import Alert from './Alert.svelte';
  import Button from './Button.svelte';
  import type { FormState } from '$lib/utils/form-helpers';
  
  export let formState: FormState;
  export let onSubmit: () => void | Promise<void>;
  export let submitLabel: string = 'Soumettre';
  export let loadingLabel: string = 'Chargement...';
  export let variant: 'primary' | 'secondary' | 'ghost' | 'danger' = 'primary';
  export let size: 'sm' | 'md' | 'lg' = 'lg';
  export let fullWidth: boolean = true;
  export let disabled: boolean = false;
  export let className: string = '';
  
  // Gestion de la soumission
  async function handleSubmit(event: Event) {
    event.preventDefault();
    await onSubmit();
  }
</script>

<form 
  class="space-y-6 {className}"
  on:submit={handleSubmit}
  novalidate
>
  <!-- Messages d'erreur -->
  {#if formState.error}
    <Alert 
      type="error" 
      message={formState.error}
      dismissible={true}
    />
  {/if}
  
  <!-- Messages de succès -->
  {#if formState.success}
    <Alert 
      type="success" 
      message={formState.success}
      dismissible={true}
    />
  {/if}
  
  <!-- Contenu du formulaire (slot) -->
  <slot />
  
  <!-- Bouton de soumission -->
  <Button
    type="submit"
    {variant}
    {size}
    {fullWidth}
    {disabled}
    loading={formState.loading}
  >
    {formState.loading ? loadingLabel : submitLabel}
  </Button>
</form>
