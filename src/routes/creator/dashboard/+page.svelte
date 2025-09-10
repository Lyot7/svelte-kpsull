<script lang="ts">
  import { onMount } from 'svelte';
  import Button from '../../../ui/components/Button.svelte';
  import Header from '../../../ui/components/Header.svelte';
  
  // Données du dashboard
  let stats = {
    totalOrders: 0,
    totalRevenue: 0,
    activeProducts: 0,
    pendingOrders: 0
  };
  
  let recentOrders: any[] = [];
  let loading = true;
  
  // Simuler le chargement des données
  onMount(async () => {
    // TODO: Remplacer par de vraies API calls
    setTimeout(() => {
      stats = {
        totalOrders: 24,
        totalRevenue: 1250.50,
        activeProducts: 8,
        pendingOrders: 3
      };
      
      recentOrders = [
        {
          id: 'CMD-001',
          clientName: 'Marie Dupont',
          products: ['T-shirt artisanal'],
          total: 45.00,
          status: 'paid',
          date: new Date('2024-01-15')
        },
        {
          id: 'CMD-002', 
          clientName: 'Jean Martin',
          products: ['Casquette brodée', 'Sac en toile'],
          total: 89.00,
          status: 'shipped',
          date: new Date('2024-01-14')
        }
      ];
      
      loading = false;
    }, 1000);
  });
  
  // Formatage monétaire
  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  }
  
  // Formatage date
  function formatDate(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  }
  
  // Badge de statut
  function getStatusBadge(status: string): { text: string, class: string } {
    switch (status) {
      case 'paid':
        return { text: 'Payée', class: 'bg-green-100 text-green-800' };
      case 'shipped':
        return { text: 'Expédiée', class: 'bg-blue-100 text-blue-800' };
      case 'delivered':
        return { text: 'Livrée', class: 'bg-purple-100 text-purple-800' };
      case 'pending':
        return { text: 'En attente', class: 'bg-yellow-100 text-yellow-800' };
      default:
        return { text: status, class: 'bg-gray-100 text-gray-800' };
    }
  }
</script>

<svelte:head>
  <title>Dashboard Créateur | KPSULL</title>
</svelte:head>

<!-- Header -->
<Header user={{firstName: 'Jane', lastName: 'Smith', role: 'creator', email: 'jane@example.com'}} />

<div class="min-h-screen bg-gray-50">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    
    <!-- En-tête du dashboard -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-2">Dashboard Créateur</h1>
      <p class="text-gray-600">Gérez votre boutique et suivez vos ventes</p>
    </div>
    
    <!-- Actions rapides -->
    <div class="mb-8 flex flex-wrap gap-4">
      <Button variant="primary" href="/creator/products/new">
        ➕ Ajouter un produit
      </Button>
      <Button variant="secondary" href="/creator/products">
        📦 Mes produits
      </Button>
      <Button variant="secondary" href="/creator/orders">
        📋 Commandes
      </Button>
    </div>
    
    {#if loading}
      <!-- État de chargement -->
      <div class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#ea580c]"></div>
        <p class="mt-4 text-gray-600">Chargement de votre dashboard...</p>
      </div>
    {:else}
      <!-- Statistiques -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        <!-- Total des commandes -->
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 mb-1">Total des commandes</p>
              <p class="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
            </div>
            <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <span class="text-2xl">📦</span>
            </div>
          </div>
        </div>
        
        <!-- Chiffre d'affaires -->
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 mb-1">Chiffre d'affaires</p>
              <p class="text-2xl font-bold text-[#ea580c]">{formatCurrency(stats.totalRevenue)}</p>
            </div>
            <div class="w-12 h-12 bg-[#ea580c]/10 rounded-xl flex items-center justify-center">
              <span class="text-2xl">💰</span>
            </div>
          </div>
        </div>
        
        <!-- Produits actifs -->
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 mb-1">Produits actifs</p>
              <p class="text-2xl font-bold text-gray-900">{stats.activeProducts}</p>
            </div>
            <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <span class="text-2xl">🎨</span>
            </div>
          </div>
        </div>
        
        <!-- Commandes en attente -->
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 mb-1">En attente</p>
              <p class="text-2xl font-bold text-amber-600">{stats.pendingOrders}</p>
            </div>
            <div class="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
              <span class="text-2xl">⏳</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Grille principale -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        <!-- Commandes récentes -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-200">
          <div class="p-6 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <h2 class="text-xl font-semibold text-gray-900">Commandes récentes</h2>
              <Button variant="ghost" size="sm" href="/creator/orders">
                Voir tout →
              </Button>
            </div>
          </div>
          
          <div class="p-6">
            {#if recentOrders.length === 0}
              <div class="text-center py-8">
                <div class="text-4xl mb-4">📋</div>
                <p class="text-gray-600">Aucune commande récente</p>
              </div>
            {:else}
              <div class="space-y-4">
                {#each recentOrders as order}
                  <div class="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div class="flex-1">
                      <div class="flex items-center space-x-3 mb-2">
                        <span class="font-medium text-gray-900">{order.id}</span>
                        <span class="px-2 py-1 text-xs font-medium rounded-full {getStatusBadge(order.status).class}">
                          {getStatusBadge(order.status).text}
                        </span>
                      </div>
                      <p class="text-sm text-gray-600 mb-1">{order.clientName}</p>
                      <p class="text-sm text-gray-500">{order.products.join(', ')}</p>
                    </div>
                    <div class="text-right">
                      <p class="font-semibold text-gray-900">{formatCurrency(order.total)}</p>
                      <p class="text-sm text-gray-500">{formatDate(order.date)}</p>
                    </div>
                  </div>
                {/each}
              </div>
            {/if}
          </div>
        </div>
        
        <!-- Abonnement et infos -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-200">
          <div class="p-6 border-b border-gray-200">
            <h2 class="text-xl font-semibold text-gray-900">Mon abonnement</h2>
          </div>
          
          <div class="p-6">
            <div class="space-y-6">
              
              <!-- Statut abonnement -->
              <div class="flex items-center justify-between p-4 bg-green-50 rounded-xl border border-green-200">
                <div class="flex items-center space-x-3">
                  <div class="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <span class="text-green-600">✓</span>
                  </div>
                  <div>
                    <p class="font-medium text-green-800">Abonnement actif</p>
                    <p class="text-sm text-green-600">Expire le 15/12/2024</p>
                  </div>
                </div>
                <span class="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                  Annuel
                </span>
              </div>
              
              <!-- Actions abonnement -->
              <div class="space-y-3">
                <Button variant="secondary" fullWidth href="/creator/subscription">
                  Gérer mon abonnement
                </Button>
                <Button variant="ghost" fullWidth href="/creator/billing">
                  Historique de facturation
                </Button>
              </div>
              
              <!-- Commission -->
              <div class="p-4 bg-gray-50 rounded-xl">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-sm text-gray-600">Commission KPSULL</span>
                  <span class="text-sm font-medium text-gray-900">5%</span>
                </div>
                <p class="text-xs text-gray-500">
                  Commission prélevée automatiquement sur chaque vente
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Conseils et astuces -->
      <div class="mt-8 bg-gradient-to-r from-[#ea580c] to-orange-600 rounded-2xl p-6 text-white">
        <div class="flex items-start space-x-4">
          <div class="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <span class="text-2xl">💡</span>
          </div>
          <div class="flex-1">
            <h3 class="text-xl font-semibold mb-2">Conseil du jour</h3>
            <p class="text-orange-100 mb-4">
              Ajoutez des photos de qualité à vos produits pour augmenter vos ventes de 40% en moyenne !
            </p>
            <Button variant="secondary" size="sm">
              Voir tous les conseils
            </Button>
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>
