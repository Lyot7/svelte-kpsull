<script lang="ts">
  // Composant PriceRangeSlider pour les filtres de prix - KPSULL Design System
  
  export let minPrice: number;
  export let maxPrice: number;
  export let min: number = 0;
  export let max: number = 10000;
  export let step: number = 50;
  
  let rangeMin: number;
  let rangeMax: number;
  
  // Initialiser les valeurs
  $: {
    rangeMin = minPrice;
    rangeMax = maxPrice;
  }
  
  // Mettre à jour les valeurs et déclencher l'événement
  function updateValues() {
    if (rangeMin > rangeMax) {
      // Éviter que min dépasse max
      rangeMin = rangeMax;
    }
    
    // Émettre les nouvelles valeurs
    minPrice = rangeMin;
    maxPrice = rangeMax;
    
    // Dispatch l'événement de changement
    dispatch('change', { minPrice, maxPrice });
  }
  
  import { createEventDispatcher } from 'svelte';
  const dispatch = createEventDispatcher();
</script>

<div class="price-range-slider w-full">
  <div class="flex justify-between mb-2 text-sm text-gray-600">
    <span>{rangeMin}€</span>
    <span>{rangeMax}€</span>
  </div>
  
  <div class="relative h-2 bg-gray-200 rounded-full my-6">
    <!-- Track de fond -->
    <div 
      class="absolute h-2 bg-[#ea580c] rounded-full"
      style="left: {(rangeMin - min) / (max - min) * 100}%; right: {100 - (rangeMax - min) / (max - min) * 100}%"
    ></div>
    
    <!-- Curseur min -->
    <input 
      type="range" 
      bind:value={rangeMin}
      min={min} 
      max={max} 
      {step}
      on:change={updateValues}
      on:input={updateValues}
      class="absolute w-full h-2 appearance-none bg-transparent pointer-events-auto cursor-pointer"
    />
    
    <!-- Curseur max -->
    <input 
      type="range" 
      bind:value={rangeMax} 
      min={min} 
      max={max} 
      {step}
      on:change={updateValues}
      on:input={updateValues}
      class="absolute w-full h-2 appearance-none bg-transparent pointer-events-auto cursor-pointer"
    />
  </div>
</div>

<style>
  input[type="range"] {
    -webkit-appearance: none;
    appearance: none;
    pointer-events: none;
  }
  
  input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    height: 20px;
    width: 20px;
    border-radius: 50%;
    background: #ea580c;
    cursor: pointer;
    pointer-events: auto;
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
    margin-top: -9px; /* Pour centrer le curseur */
  }
  
  input[type="range"]::-moz-range-thumb {
    height: 20px;
    width: 20px;
    border-radius: 50%;
    background: #ea580c;
    cursor: pointer;
    pointer-events: auto;
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
    border: none;
  }
  
  input[type="range"]:focus {
    outline: none;
  }
  
  input[type="range"]:focus::-webkit-slider-thumb {
    box-shadow: 0 0 0 3px rgba(234, 88, 12, 0.2);
  }
  
  input[type="range"]:focus::-moz-range-thumb {
    box-shadow: 0 0 0 3px rgba(234, 88, 12, 0.2);
  }
</style>
