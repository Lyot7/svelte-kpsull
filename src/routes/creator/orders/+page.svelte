<script lang="ts">
  import { onMount } from 'svelte';
  import Button from '../../../ui/components/Button.svelte';
  import Alert from '../../../ui/components/Alert.svelte';
  import { OrderEntity, type Order, type OrderItem, type OrderStatus } from '../../../domain/entities/order';
  
  // Données du serveur
  export let data;
  
  // Types pour les données du serveur
  interface ServerOrder {
    id: string;
    clientId: string;
    clientName: string;
    clientEmail: string;
    totalAmount: number;
    platformCommission: number;
    shippingCost: number;
    shippingProvider: string;
    status: OrderStatus;
    trackingNumber?: string;
    createdAt: Date;
    updatedAt: Date;
  }
  
  interface ServerOrderItem {
    id: string;
    orderId: string;
    productId: string;
    productName: string;
    productImage?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }
  
  // État de la page
  let orders: ServerOrder[] = [];
  let orderItems: Record<string, ServerOrderItem[]> = {};
  let loading = true;
  let error: string | null = null;
  
  // Filtres
  let statusFilter: OrderStatus | 'all' = 'all';
  let searchQuery = '';
  let currentPage = 1;
  let totalPages = 1;
  let itemsPerPage = 10;
  
  // Fonction pour charger les commandes
  async function loadOrders() {
    loading = true;
    error = null;
    
    try {
      // Utiliser les vraies données du serveur
      orders = data.orders.map((order: any) => ({
        id: order.id,
        clientId: order.client.id,
        clientName: `${order.client.firstName} ${order.client.lastName}`,
        clientEmail: order.client.email,
        totalAmount: Number(order.totalAmount),
        platformCommission: Number(order.platformCommission || 0),
        shippingCost: Number(order.shippingCost || 0),
        shippingProvider: order.shippingProvider,
        status: order.status,
        trackingNumber: order.trackingNumber,
        createdAt: new Date(order.createdAt),
        updatedAt: new Date(order.updatedAt)
      }));
      
      // Mapper les articles des commandes
      orderItems = {};
      data.orders.forEach((order: any) => {
        orderItems[order.id] = order.items.map((item: any) => ({
          id: item.id,
          orderId: order.id,
          productId: item.product.id,
          productName: item.product.name,
          productImage: item.product.images?.[0] || null,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          totalPrice: Number(item.totalPrice)
        }));
      });
      
      loading = false;
    } catch (err) {
      error = 'Erreur lors du chargement des commandes';
      loading = false;
    }
  }
  
  // Chargement initial
  onMount(() => {
    loadOrders();
  });
  
  // Fonction pour filtrer par statut
  function filterByStatus(status: OrderStatus | 'all') {
    statusFilter = status;
    currentPage = 1;
    loadOrders();
  }
  
  // Fonction pour rechercher
  function handleSearch() {
    currentPage = 1;
    loadOrders();
  }
  
  // Fonction pour changer de page
  function changePage(page: number) {
    if (page >= 1 && page <= totalPages) {
      currentPage = page;
      loadOrders();
    }
  }
  
  // Fonction pour marquer une commande comme expédiée
  async function markAsShipped(orderId: string) {
    // Simuler un appel API
    console.log(`Marquer la commande ${orderId} comme expédiée`);
  }
  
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
  function getStatusBadge(status: OrderStatus): { text: string, class: string } {
    switch (status) {
      case 'paid':
        return { text: 'Payée', class: 'bg-green-100 text-green-800' };
      case 'shipped':
        return { text: 'Expédiée', class: 'bg-blue-100 text-blue-800' };
      case 'delivered':
        return { text: 'Livrée', class: 'bg-purple-100 text-purple-800' };
      case 'cancelled':
        return { text: 'Annulée', class: 'bg-red-100 text-red-800' };
      default:
        return { text: 'En attente', class: 'bg-yellow-100 text-yellow-800' };
    }
  }
  
  // Obtenir le nom du transporteur
  function getShippingProviderName(provider: string): string {
    switch (provider) {
      case 'mondial_relay':
        return 'Mondial Relay';
      case 'chronopost':
        return 'Chronopost';
      case 'colissimo':
        return 'Colissimo';
      default:
        return provider;
    }
  }
</script>

<svelte:head>
  <title>Gestion des Commandes | KPSULL</title>
</svelte:head>

<!-- Le Header est maintenant dans le layout principal -->

<div class="min-h-screen bg-gray-50">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    
    <!-- En-tête de la page -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-2">Gestion des Commandes</h1>
      <p class="text-gray-600">Suivez et gérez les commandes de vos clients</p>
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
    
    <!-- Filtres et recherche -->
    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 mb-8">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <!-- Filtres par statut -->
        <div class="flex flex-wrap gap-2">
          <button
            on:click={() => filterByStatus('all')}
            class="px-4 py-2 rounded-lg text-sm font-medium transition-colors {statusFilter === 'all' ? 'bg-[#ea580c] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
          >
            Toutes
          </button>
          <button
            on:click={() => filterByStatus('pending')}
            class="px-4 py-2 rounded-lg text-sm font-medium transition-colors {statusFilter === 'pending' ? 'bg-[#ea580c] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
          >
            En attente
          </button>
          <button
            on:click={() => filterByStatus('paid')}
            class="px-4 py-2 rounded-lg text-sm font-medium transition-colors {statusFilter === 'paid' ? 'bg-[#ea580c] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
          >
            Payées
          </button>
          <button
            on:click={() => filterByStatus('shipped')}
            class="px-4 py-2 rounded-lg text-sm font-medium transition-colors {statusFilter === 'shipped' ? 'bg-[#ea580c] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
          >
            Expédiées
          </button>
          <button
            on:click={() => filterByStatus('delivered')}
            class="px-4 py-2 rounded-lg text-sm font-medium transition-colors {statusFilter === 'delivered' ? 'bg-[#ea580c] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
          >
            Livrées
          </button>
          <button
            on:click={() => filterByStatus('cancelled')}
            class="px-4 py-2 rounded-lg text-sm font-medium transition-colors {statusFilter === 'cancelled' ? 'bg-[#ea580c] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
          >
            Annulées
          </button>
        </div>
        
        <!-- Recherche -->
        <div class="flex gap-2">
          <input
            type="text"
            placeholder="Rechercher une commande..."
            bind:value={searchQuery}
            on:keydown={(e) => e.key === 'Enter' && handleSearch()}
            class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ea580c] focus:border-transparent"
          />
          <Button variant="primary" on:click={handleSearch}>
            Rechercher
          </Button>
        </div>
      </div>
    </div>
    
    <!-- Contenu principal -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-200">
      
      <!-- État de chargement -->
      {#if loading}
        <div class="p-8 text-center">
          <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#ea580c]"></div>
          <p class="mt-2 text-gray-600">Chargement des commandes...</p>
        </div>
      {/if}
      
      <!-- Message d'erreur -->
      {#if error}
        <div class="p-8 text-center">
          <div class="text-red-500 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p class="text-red-600 font-medium">{error}</p>
          <Button variant="primary" on:click={loadOrders} className="mt-4">
            Réessayer
          </Button>
        </div>
      {/if}
      
      <!-- Liste des commandes -->
      {#if !loading && !error}
        {#if orders.length === 0}
          <div class="p-8 text-center">
            <div class="text-gray-400 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <p class="text-gray-600 font-medium">Aucune commande trouvée</p>
            <p class="text-gray-500 text-sm mt-1">
              {#if statusFilter !== 'all' || searchQuery}
                Aucune commande ne correspond à vos critères de recherche.
              {:else}
                Vous n'avez pas encore reçu de commandes.
              {/if}
            </p>
          </div>
        {:else}
          <!-- Tableau des commandes -->
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Commande
                  </th>
                  <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Client
                  </th>
                  <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Articles
                  </th>
                  <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Montant
                  </th>
                  <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                {#each orders as order (order.id)}
                  <tr class="hover:bg-gray-50">
                    <!-- ID de la commande -->
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-900">
                        #{order.id.slice(-8)}
                      </div>
                    </td>
                    
                    <!-- Client -->
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm text-gray-900">{order.clientName}</div>
                      <div class="text-sm text-gray-500">{order.clientEmail}</div>
                    </td>
                    
                    <!-- Articles -->
                    <td class="px-6 py-4">
                      <div class="text-sm text-gray-900">
                        {orderItems[order.id]?.length || 0} article(s)
                      </div>
                      {#if orderItems[order.id]?.length > 0}
                        <div class="text-xs text-gray-500 mt-1">
                          {orderItems[order.id][0].productName}
                          {#if orderItems[order.id].length > 1}
                            et {orderItems[order.id].length - 1} autre(s)
                          {/if}
                        </div>
                      {/if}
                    </td>
                    
                    <!-- Montant -->
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-900">
                        {formatCurrency(order.totalAmount)}
                      </div>
                      <div class="text-xs text-gray-500">
                        Frais: {formatCurrency(order.shippingCost)}
                      </div>
                    </td>
                    
                    <!-- Statut -->
                    <td class="px-6 py-4 whitespace-nowrap">
                      {#if true}
                        {@const statusInfo = getStatusBadge(order.status)}
                        <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full {statusInfo.class}">
                          {statusInfo.text}
                        </span>
                      {/if}
                    </td>
                    
                    <!-- Date -->
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(order.createdAt)}
                    </td>
                    
                    <!-- Actions -->
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div class="flex items-center space-x-2">
                        {#if order.status === 'paid'}
                          <button
                            on:click={() => markAsShipped(order.id)}
                            class="text-[#ea580c] hover:text-[#dc2626] transition-colors"
                          >
                            Marquer comme expédiée
                          </button>
                        {/if}
                        
                        <button
                          class="text-gray-600 hover:text-gray-900 transition-colors"
                        >
                          Voir détails
                        </button>
                      </div>
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
          
          <!-- Pagination -->
          {#if totalPages > 1}
            <div class="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div class="flex-1 flex justify-between sm:hidden">
                <button
                  on:click={() => changePage(currentPage - 1)}
                  disabled={currentPage === 1}
                  class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Précédent
                </button>
                <button
                  on:click={() => changePage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Suivant
                </button>
              </div>
              <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p class="text-sm text-gray-700">
                    Affichage de
                    <span class="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span>
                    à
                    <span class="font-medium">{Math.min(currentPage * itemsPerPage, orders.length)}</span>
                    sur
                    <span class="font-medium">{orders.length}</span>
                    résultats
                  </p>
                </div>
                <div>
                  <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                      on:click={() => changePage(currentPage - 1)}
                      disabled={currentPage === 1}
                      class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span class="sr-only">Précédent</span>
                      <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" />
                      </svg>
                    </button>
                    
                    {#each Array.from({length: totalPages}, (_, i) => i + 1) as page}
                      <button
                        on:click={() => changePage(page)}
                        class="relative inline-flex items-center px-4 py-2 border text-sm font-medium {page === currentPage ? 'z-10 bg-[#ea580c] border-[#ea580c] text-white' : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'}"
                      >
                        {page}
                      </button>
                    {/each}
                    
                    <button
                      on:click={() => changePage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span class="sr-only">Suivant</span>
                      <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" />
                      </svg>
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          {/if}
        {/if}
      {/if}
    </div>
  </div>
</div>