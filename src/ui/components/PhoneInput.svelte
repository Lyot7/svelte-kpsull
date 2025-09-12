<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  
  export let value: string = '';
  export let label: string = '';
  export let placeholder: string = '';
  export let required: boolean = false;
  export let error: string = '';
  export let disabled: boolean = false;
  
  const dispatch = createEventDispatcher();
  
  // Liste des pays avec leurs codes et drapeaux
  const countries = [
    { code: 'FR', name: 'France', flag: '🇫🇷', dialCode: '+33', pattern: /^(\+33|0)[1-9](\d{8})$/ },
    { code: 'BE', name: 'Belgique', flag: '🇧🇪', dialCode: '+32', pattern: /^(\+32|0)[1-9](\d{7,8})$/ },
    { code: 'CH', name: 'Suisse', flag: '🇨🇭', dialCode: '+41', pattern: /^(\+41|0)[1-9](\d{8})$/ },
    { code: 'US', name: 'USA/Canada', flag: '🇺🇸', dialCode: '+1', pattern: /^(\+1|1)?[2-9]\d{2}[2-9]\d{2}\d{4}$/ },
    { code: 'GB', name: 'Royaume-Uni', flag: '🇬🇧', dialCode: '+44', pattern: /^(\+44|0)[1-9]\d{8,9}$/ },
    { code: 'DE', name: 'Allemagne', flag: '🇩🇪', dialCode: '+49', pattern: /^(\+49|0)[1-9]\d{8,10}$/ },
    { code: 'ES', name: 'Espagne', flag: '🇪🇸', dialCode: '+34', pattern: /^(\+34|0)[6-9]\d{8}$/ },
    { code: 'IT', name: 'Italie', flag: '🇮🇹', dialCode: '+39', pattern: /^(\+39|0)[3-9]\d{8,9}$/ },
    { code: 'NL', name: 'Pays-Bas', flag: '🇳🇱', dialCode: '+31', pattern: /^(\+31|0)[1-9]\d{8}$/ },
    { code: 'PT', name: 'Portugal', flag: '🇵🇹', dialCode: '+351', pattern: /^(\+351|0)[1-9]\d{8}$/ }
  ];
  
  let selectedCountry = countries[0]; // France par défaut
  let phoneNumber = '';
  let isDropdownOpen = false;
  let inputElement: HTMLInputElement;
  
  // Séparer le code pays du numéro
  $: {
    if (value) {
      const country = countries.find(c => value.startsWith(c.dialCode));
      if (country) {
        selectedCountry = country;
        phoneNumber = value.replace(country.dialCode, '').trim();
      } else {
        phoneNumber = value;
      }
    }
  }
  
  // Formater le numéro selon le pays
  function formatPhoneNumber(number: string, country: typeof countries[0]): string {
    let cleaned = number.replace(/\D/g, '');
    
    switch (country.code) {
      case 'FR':
        // Format français: 06 32 21 37 11
        if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);
        return cleaned.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
      
      case 'BE':
        // Format belge: 04 12 34 56 78
        if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);
        return cleaned.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
      
      case 'CH':
        // Format suisse: 07 123 45 67
        if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);
        return cleaned.replace(/(\d{2})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4');
      
      case 'US':
        // Format américain: (555) 123-4567
        return cleaned.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
      
      case 'GB':
        // Format britannique: 07123 456789
        if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);
        return cleaned.replace(/(\d{5})(\d{6})/, '$1 $2');
      
      default:
        return cleaned;
    }
  }
  
  // Valider le numéro selon le pays
  function validatePhoneNumber(number: string, country: typeof countries[0]): boolean {
    const fullNumber = country.dialCode + number.replace(/\D/g, '');
    return country.pattern.test(fullNumber);
  }
  
  // Gérer le changement de pays
  function selectCountry(country: typeof countries[0]) {
    selectedCountry = country;
    isDropdownOpen = false;
    updateValue();
  }
  
  // Gérer la saisie du numéro
  function handlePhoneInput(event: Event) {
    const target = event.target as HTMLInputElement;
    const formatted = formatPhoneNumber(target.value, selectedCountry);
    phoneNumber = formatted;
    updateValue();
  }
  
  // Mettre à jour la valeur complète
  function updateValue() {
    const fullValue = selectedCountry.dialCode + ' ' + phoneNumber.replace(/\D/g, '');
    value = fullValue;
    dispatch('change', { value: fullValue, country: selectedCountry });
  }
  
  // Fermer le dropdown en cliquant à l'extérieur
  function handleClickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.phone-input-container')) {
      isDropdownOpen = false;
    }
  }
  
  // Gérer les touches du clavier
  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      isDropdownOpen = false;
    }
  }
</script>

<svelte:window on:click={handleClickOutside} on:keydown={handleKeydown} />

<div class="phone-input-container relative">
  {#if label}
    <label for="phone-input" class="block text-sm font-medium text-gray-700 mb-2">
      {label}
      {#if required}
        <span class="text-red-500 ml-1">*</span>
      {/if}
    </label>
  {/if}
  
  <div class="relative">
    <!-- Champ de saisie -->
    <div class="relative">
      <!-- Sélecteur de pays -->
      <button
        type="button"
        class="absolute left-0 top-0 h-full px-3 flex items-center space-x-2 bg-white border border-gray-300 rounded-l-2xl hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#ea580c] focus:border-transparent z-10 {error ? 'border-red-500' : ''}"
        on:click={() => isDropdownOpen = !isDropdownOpen}
        {disabled}
      >
        <span class="text-lg">{selectedCountry.flag}</span>
        <span class="text-sm text-gray-700">{selectedCountry.dialCode}</span>
        <svg 
          class="w-4 h-4 text-gray-400 transition-transform {isDropdownOpen ? 'rotate-180' : ''}" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      
      <!-- Input du numéro -->
      <input
        bind:this={inputElement}
        id="phone-input"
        type="tel"
        class="w-full pl-24 pr-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#ea580c] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed {error ? 'border-red-500' : ''}"
        placeholder={placeholder}
        value={phoneNumber}
        on:input={handlePhoneInput}
        {required}
        {disabled}
        autocomplete="tel"
      />
    </div>
    
    <!-- Dropdown des pays -->
    {#if isDropdownOpen}
      <div class="absolute top-full left-0 mt-1 w-full bg-white border border-gray-300 rounded-2xl shadow-lg z-50 max-h-60 overflow-y-auto">
        {#each countries as country}
          <button
            type="button"
            class="w-full px-4 py-3 flex items-center space-x-3 hover:bg-gray-50 focus:outline-none focus:bg-gray-50 first:rounded-t-2xl last:rounded-b-2xl {selectedCountry.code === country.code ? 'bg-green-50 border-r-2 border-green-500' : ''}"
            on:click={() => selectCountry(country)}
          >
            <span class="text-lg">{country.flag}</span>
            <span class="text-sm text-gray-700">{country.name}</span>
            <span class="text-xs text-gray-500 ml-auto">{country.dialCode}</span>
          </button>
        {/each}
      </div>
    {/if}
  </div>
  
  <!-- Message d'erreur -->
  {#if error}
    <p class="mt-2 text-sm text-red-600">{error}</p>
  {/if}
  
  <!-- Message d'aide -->
  {#if phoneNumber && !validatePhoneNumber(phoneNumber, selectedCountry)}
    <p class="mt-2 text-sm text-amber-600">
      Format attendu pour {selectedCountry.name}: {selectedCountry.dialCode} XXXXXXXXX
    </p>
  {/if}
</div>

<style>
  .phone-input-container {
    font-family: inherit;
  }
  
  input[type="tel"] {
    font-variant-numeric: tabular-nums;
  }
</style>
