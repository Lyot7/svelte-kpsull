<script lang="ts">
  import Button from '../../../ui/components/Button.svelte';
  import Alert from '../../../ui/components/Alert.svelte';
  
  // Données du serveur
  export let data;
  
  // Données du créateur
  const creator = {
    ...data.creator,
    phone: data.creator.phone || undefined
  };
  
  // Statistiques
  const stats = {
    totalOrders: data.stats.ordersCount || 0,
    totalRevenue: 0, // À calculer à partir des commandes réelles
    activeProducts: data.stats.productsCount || 0,
    pendingOrders: 0 // À calculer à partir des commandes réelles
  };
  
  // Commandes récentes
  const recentOrders = data.recentOrders.map(order => ({
    id: order.id,
    date: order.createdAt,
    customer: order.clientId, // Idéalement, on afficherait le nom du client
    amount: Number(order.totalAmount) || 0,
    status: order.status
  }));
  
  // Formatage monétaire
  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  }
  
  // Formatage de date
  function formatDate(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date(date));
  }
  
  // Traduction des statuts
  const statusTranslations = {
    pending: 'En attente',
    paid: 'Payée',
    shipped: 'Expédiée',
    delivered: 'Livrée',
    cancelled: 'Annulée'
  };
  
  // Classes de couleur pour les statuts
  const statusClasses = {
    pending: 'bg-yellow-100 text-yellow-800',
    paid: 'bg-blue-100 text-blue-800',
    shipped: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  };
</script>

<!-- Le Header est maintenant dans le layout principal -->

<div class="container mx-auto px-4 py-8">
  <div class="mb-8">
    <h1 class="text-2xl font-bold text-gray-900 mb-2">Bonjour, {creator.firstName} 👋</h1>
    <p class="text-gray-600">Voici un aperçu de votre activité sur la plateforme.</p>
  </div>

  <!-- Alerte d'abonnement -->
  {#if !data.subscriptionAccess.canPublishProducts}
    <div class="mb-6">
      <Alert
        type="warning"
        title="Abonnement requis"
        message={data.subscriptionAccess.reason || 'Vous devez avoir un abonnement actif pour publier vos produits.'}
      />
      <div class="mt-4">
        <Button variant="primary" href="/creator/subscription">
          Gérer mon abonnement
        </Button>
      </div>
    </div>
  {/if}
  
  <!-- Statistiques -->
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
    <!-- Total des commandes -->
    <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-sm font-medium text-gray-500">Commandes</h3>
        <div class="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
      </div>
      <div class="text-2xl font-bold text-gray-900">{stats.totalOrders}</div>
      <p class="text-sm text-gray-500 mt-1">Commandes totales</p>
    </div>
    
    <!-- Chiffre d'affaires -->
    <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-sm font-medium text-gray-500">Revenus</h3>
        <div class="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>
      <div class="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalRevenue)}</div>
      <p class="text-sm text-gray-500 mt-1">Chiffre d'affaires total</p>
    </div>
    
    <!-- Produits actifs -->
    <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-sm font-medium text-gray-500">Produits</h3>
        <div class="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
      </div>
      <div class="text-2xl font-bold text-gray-900">{stats.activeProducts}</div>
      <p class="text-sm text-gray-500 mt-1">Produits actifs</p>
    </div>
    
    <!-- Commandes en attente -->
    <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-sm font-medium text-gray-500">En attente</h3>
        <div class="w-10 h-10 rounded-full bg-yellow-50 flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>
      <div class="text-2xl font-bold text-gray-900">{stats.pendingOrders}</div>
      <p class="text-sm text-gray-500 mt-1">Commandes en attente</p>
    </div>
  </div>
  
  <!-- Commandes récentes -->
  <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-lg font-bold text-gray-900">Commandes récentes</h2>
      <Button variant="ghost" href="/creator/orders" size="sm">
        Voir toutes les commandes
      </Button>
    </div>
    
    {#if recentOrders.length === 0}
      <div class="text-center py-8">
        <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-50 flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-gray-900 mb-2">Aucune commande</h3>
        <p class="text-gray-500 max-w-sm mx-auto">
          Vous n'avez pas encore reçu de commandes. Elles apparaîtront ici dès que des clients achèteront vos produits.
        </p>
      </div>
    {:else}
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <th class="px-4 py-3">ID</th>
              <th class="px-4 py-3">Date</th>
              <th class="px-4 py-3">Client</th>
              <th class="px-4 py-3">Montant</th>
              <th class="px-4 py-3">Statut</th>
              <th class="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            {#each recentOrders as order}
              <tr class="hover:bg-gray-50">
                <td class="px-4 py-4 whitespace-nowrap font-medium text-gray-900">{order.id}</td>
                <td class="px-4 py-4 whitespace-nowrap text-gray-600">{formatDate(order.date)}</td>
                <td class="px-4 py-4 whitespace-nowrap text-gray-600">{order.customer}</td>
                <td class="px-4 py-4 whitespace-nowrap text-gray-900 font-medium">{formatCurrency(order.amount)}</td>
                <td class="px-4 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium {statusClasses[order.status] || 'bg-gray-100 text-gray-800'}">
                    {statusTranslations[order.status] || order.status}
                  </span>
                </td>
                <td class="px-4 py-4 whitespace-nowrap text-right">
                  <Button variant="ghost" href={`/creator/orders/${order.id}`} size="sm">
                    Détails
                  </Button>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>
  
  <!-- Actions rapides -->
  <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
    <h2 class="text-lg font-bold text-gray-900 mb-6">Actions rapides</h2>
    
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Button variant="primary" href="/creator/products/new" fullWidth>
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        Nouveau produit
      </Button>
      
      <Button variant="ghost" href="/creator/products" fullWidth>
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
        Gérer les produits
      </Button>
      
      <Button variant="ghost" href="/creator/orders" fullWidth>
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
        Voir les commandes
      </Button>
      
      <Button variant="ghost" href="/creator/subscription" fullWidth>
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Mon abonnement
      </Button>
    </div>
  </div>
</div>