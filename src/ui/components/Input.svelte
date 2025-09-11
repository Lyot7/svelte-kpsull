<script lang="ts">
  // Composant Input réutilisable - KPSULL Design System
  import { onMount } from 'svelte';
  
  export let type: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search' = 'text';
  export let value: string | number = '';
  export let placeholder = '';
  export let label = '';
  export let required = false;
  export let disabled = false;
  export let error = '';
  export let success = '';
  export let hint = '';
  export let icon = '';
  export let iconPosition: 'left' | 'right' = 'left';
  export let fullWidth = true;
  export let id = '';
  export let name = '';
  export let autocomplete: string | undefined = undefined;
  export let min: string | number | undefined = undefined;
  export let max: string | number | undefined = undefined;
  export let step: string | number | undefined = undefined;
  export let pattern = '';
  export let readonly = false;
  
  // Classes de base avec design KPSULL
  const baseClasses = 'block w-full px-4 py-3 text-base border rounded-2xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed';
  
  // États
  $: stateClasses = error 
    ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
    : success 
    ? 'border-green-300 focus:border-green-500 focus:ring-green-500'
    : 'border-gray-300 focus:border-[#ea580c] focus:ring-[#ea580c]';
  
  $: classes = [
    baseClasses,
    stateClasses,
    icon && iconPosition === 'left' ? 'pl-12' : '',
    icon && iconPosition === 'right' ? 'pr-12' : '',
    !fullWidth ? 'w-auto' : ''
  ].filter(Boolean).join(' ');
  
  // Génération d'un ID unique si non fourni
  $: inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
  
  // Désactiver la validation HTML5 native pour l'email
  // Cela permet d'éviter les messages d'erreur du navigateur
  // et de gérer la validation côté application
  let inputElement: HTMLInputElement;
  
  onMount(() => {
    if (type === 'email' && inputElement) {
      // Désactiver la validation du format email par le navigateur
      // Utiliser la propriété noValidate du formulaire parent plutôt que l'attribut
      const form = inputElement.closest('form');
      if (form) {
        form.noValidate = true;
      }
    }
  });
</script>

<div class="space-y-2" class:w-full={fullWidth}>
  <!-- Label -->
  {#if label}
    <label for={inputId} class="block text-sm font-medium text-gray-900">
      {label}
      {#if required}
        <span class="text-red-500 ml-1">*</span>
      {/if}
    </label>
  {/if}
  
  <!-- Input container -->
  <div class="relative">
    <!-- Icône gauche -->
    {#if icon && iconPosition === 'left'}
      <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
        <span class="text-gray-400 text-lg">{icon}</span>
      </div>
    {/if}
    
    <!-- Input field -->
    <input
      {type}
      {placeholder}
      {required}
      {disabled}
      {readonly}
      {name}
      autocomplete={autocomplete as any}
      {min}
      {max}
      {step}
      pattern={pattern || undefined}
      bind:value
      bind:this={inputElement}
      id={inputId}
      class={classes}
      on:input
      on:focus
      on:blur
      on:change
      on:keydown
      on:keyup
      on:keypress
    />
    
    <!-- Icône droite -->
    {#if icon && iconPosition === 'right'}
      <div class="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
        <span class="text-gray-400 text-lg">{icon}</span>
      </div>
    {/if}
  </div>
  
  <!-- Messages d'état -->
  {#if error}
    <p class="text-sm text-red-600 flex items-center space-x-2">
      <span>⚠️</span>
      <span>{error}</span>
    </p>
  {:else if success}
    <p class="text-sm text-green-600 flex items-center space-x-2">
      <span>✅</span>
      <span>{success}</span>
    </p>
  {:else if hint}
    <p class="text-sm text-gray-500">{hint}</p>
  {/if}
</div>
