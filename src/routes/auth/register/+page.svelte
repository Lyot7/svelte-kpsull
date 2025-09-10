<script lang="ts">
  import Button from '../../../ui/components/Button.svelte';
  import { goto } from '$app/navigation';
</script>

<svelte:head>
  <title>Choisir votre type de compte | KPSULL</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
  <div class="sm:mx-auto sm:w-full sm:max-w-2xl">
    <!-- Logo KPSULL -->
    <div class="flex justify-center">
      <a href="/" class="flex items-center space-x-3">
        <div class="w-12 h-12 bg-[#ea580c] rounded-2xl flex items-center justify-center">
          <span class="text-white font-bold text-xl">K</span>
        </div>
        <span class="font-asimovian text-2xl font-bold text-gray-900">KPSULL</span>
      </a>
    </div>
    
    <h2 class="mt-6 text-center text-3xl font-bold text-gray-900">
      Quel type de compte souhaitez-vous créer ?
    </h2>
    
    <p class="mt-2 text-center text-sm text-gray-600">
      Choisissez selon votre usage de la plateforme
    </p>
  </div>

  <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-2xl">
    <div class="grid md:grid-cols-2 gap-6 px-4">
      
      <!-- Compte Client -->
      <div class="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-200">
        <div class="text-center space-y-4">
          <!-- Icône -->
          <div class="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto">
            <span class="text-3xl">🛍️</span>
          </div>
          
          <!-- Titre -->
          <h3 class="text-xl font-bold text-gray-900">Compte Client</h3>
          
          <!-- Description -->
          <p class="text-gray-600 text-sm leading-relaxed">
            Parfait pour découvrir et acheter des créations uniques de nos créateurs talentueux.
          </p>
          
          <!-- Avantages -->
          <ul class="text-left text-sm text-gray-600 space-y-2">
            <li class="flex items-center space-x-2">
              <span class="text-green-500">✓</span>
              <span>Navigation dans toutes les créations</span>
            </li>
            <li class="flex items-center space-x-2">
              <span class="text-green-500">✓</span>
              <span>Panier et commandes</span>
            </li>
            <li class="flex items-center space-x-2">
              <span class="text-green-500">✓</span>
              <span>Suivi de livraison</span>
            </li>
            <li class="flex items-center space-x-2">
              <span class="text-green-500">✓</span>
              <span>Support client</span>
            </li>
          </ul>
          
          <!-- Bouton -->
          <Button
            variant="secondary"
            size="lg"
            href="/auth/register/client"
            fullWidth
          >
            Créer un compte client
          </Button>
        </div>
      </div>
      
      <!-- Compte Créateur -->
      <div class="bg-white p-8 rounded-2xl shadow-lg border-2 border-[#ea580c] hover:shadow-xl transition-all duration-200 relative">
        <!-- Badge recommandé -->
        <div class="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <span class="bg-[#ea580c] text-white px-4 py-1 rounded-full text-xs font-medium">
            POPULAIRE
          </span>
        </div>
        
        <div class="text-center space-y-4">
          <!-- Icône -->
          <div class="w-16 h-16 bg-[#ea580c]/10 rounded-2xl flex items-center justify-center mx-auto">
            <span class="text-3xl">🎨</span>
          </div>
          
          <!-- Titre -->
          <h3 class="text-xl font-bold text-gray-900">Compte Créateur</h3>
          
          <!-- Description -->
          <p class="text-gray-600 text-sm leading-relaxed">
            Idéal pour vendre vos créations et développer votre activité sur notre marketplace.
          </p>
          
          <!-- Avantages -->
          <ul class="text-left text-sm text-gray-600 space-y-2">
            <li class="flex items-center space-x-2">
              <span class="text-green-500">✓</span>
              <span>Boutique personnalisée</span>
            </li>
            <li class="flex items-center space-x-2">
              <span class="text-green-500">✓</span>
              <span>Gestion des commandes</span>
            </li>
            <li class="flex items-center space-x-2">
              <span class="text-green-500">✓</span>
              <span>Outils de promotion</span>
            </li>
            <li class="flex items-center space-x-2">
              <span class="text-green-500">✓</span>
              <span>Statistiques détaillées</span>
            </li>
          </ul>
          
          <!-- Prix -->
          <div class="bg-gray-50 rounded-xl p-4 text-center">
            <p class="text-xs text-gray-500 mb-1">Tarifs abonnement :</p>
            <p class="text-sm font-semibold text-gray-900">
              100€/mois ou 1000€/an
            </p>
            <p class="text-xs text-green-600 mt-1">
              2 mois gratuits avec l'abonnement annuel !
            </p>
          </div>
          
          <!-- Bouton -->
          <Button
            variant="primary"
            size="lg"
            href="/auth/register/creator"
            fullWidth
          >
            Créer un compte créateur
          </Button>
        </div>
      </div>
    </div>
    
    <!-- Retour -->
    <div class="mt-8 text-center">
      <Button variant="ghost" href="/auth">
        ← Retour à la connexion
      </Button>
    </div>
  </div>
</div>
