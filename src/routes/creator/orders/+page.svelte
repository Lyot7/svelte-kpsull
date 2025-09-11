<script lang="ts">
  import { onMount } from 'svelte';
  import Button from '../../../ui/components/Button.svelte';
  import { OrderEntity, type Order, type OrderItem, type OrderStatus } from '../../../domain/entities/order';
  
  // État de la page
  let orders: Order[] = [];
  let orderItems: Record<string, OrderItem[]> = {};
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
      // TODO: Remplacer par un appel API réel
      // Simulation d'un appel API avec délai
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Données de test
      const mockOrders: Order[] = [
        {
          id: 'ORD-001',
          clientId: 'client-001',
          totalAmount: 89.90,
          platformCommission: 4.50,
          shippingCost: 4.99,
          shippingProvider: 'mondial_relay',
          shippingAddressId: 'addr-001',
          status: 'paid',
          trackingNumber: 'TR123456789FR',
          createdAt: new Date('2024-09-01'),
          updatedAt: new Date('2024-09-01')
        },
        {
          id: 'ORD-002',
          clientId: 'client-002',
          totalAmount: 45.00,
          platformCommission: 2.25,
          shippingCost: 6.99,
          shippingProvider: 'colissimo',
          shippingAddressId: 'addr-002',
          status: 'pending',
          createdAt: new Date('2024-09-05'),
          updatedAt: new Date('2024-09-05')
        },
        {
          id: 'ORD-003',
          clientId: 'client-003',
          totalAmount: 129.90,
          platformCommission: 6.50,
          shippingCost: 8.99,
          shippingProvider: 'chronopost',
          shippingAddressId: 'addr-003',
          status: 'shipped',
          trackingNumber: 'TR987654321FR',
          createdAt: new Date('2024-08-28'),
          updatedAt: new Date('2024-08-29')
        },
        {
          id: 'ORD-004',
          clientId: 'client-004',
          totalAmount: 59.90,
          platformCommission: 3.00,
          shippingCost: 4.99,
          shippingProvider: 'mondial_relay',
          shippingAddressId: 'addr-004',
          status: 'delivered',
          trackingNumber: 'TR456789123FR',
          createdAt: new Date('2024-08-15'),
          updatedAt: new Date('2024-08-18')
        },
        {
          id: 'ORD-005',
          clientId: 'client-005',
          totalAmount: 75.00,
          platformCommission: 3.75,
          shippingCost: 6.99,
          shippingProvider: 'colissimo',
          shippingAddressId: 'addr-005',
          status: 'cancelled',
          createdAt: new Date('2024-08-10'),
          updatedAt: new Date('2024-08-11')
        }
      ];
      
      // Données de test pour les items de commande
      const mockOrderItems: Record<string, OrderItem[]> = {
        'ORD-001': [
          {
            id: 'item-001',
            orderId: 'ORD-001',
            productId: 'prod-001',
            creatorId: 'creator-001',
            quantity: 1,
            unitPrice: 84.91,
            totalPrice: 84.91,
            createdAt: new Date('2024-09-01')
          }
        ],
        'ORD-002': [
          {
            id: 'item-002',
            orderId: 'ORD-002',
            productId: 'prod-002',
            creatorId: 'creator-001',
            quantity: 1,
            unitPrice: 38.01,
            totalPrice: 38.01,
            createdAt: new Date('2024-09-05')
          }
        ],
        'ORD-003': [
          {
            id: 'item-003',
            orderId: 'ORD-003',
            productId: 'prod-003',
            creatorId: 'creator-001',
            quantity: 1,
            unitPrice: 99.90,
            totalPrice: 99.90,
            createdAt: new Date('2024-08-28')
          },
          {
            id: 'item-004',
            orderId: 'ORD-003',
            productId: 'prod-004',
            creatorId: 'creator-001',
            quantity: 1,
            unitPrice: 21.01,
            totalPrice: 21.01,
            createdAt: new Date('2024-08-28')
          }
        ],
        'ORD-004': [
          {
            id: 'item-005',
            orderId: 'ORD-004',
            productId: 'prod-005',
            creatorId: 'creator-001',
            quantity: 1,
            unitPrice: 54.91,
            totalPrice: 54.91,
            createdAt: new Date('2024-08-15')
          }
        ],
        'ORD-005': [
          {
            id: 'item-006',
            orderId: 'ORD-005',
            productId: 'prod-006',
            creatorId: 'creator-001',
            quantity: 1,
            unitPrice: 68.01,
            totalPrice: 68.01,
            createdAt: new Date('2024-08-10')
          }
        ]
      };
      
      // Filtrage par statut
      let filteredOrders = [...mockOrders];
      if (statusFilter !== 'all') {
        filteredOrders = filteredOrders.filter(order => order.status === statusFilter);
      }
      
      // Recherche
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filteredOrders = filteredOrders.filter(order => 
          order.id.toLowerCase().includes(query) || 
          order.trackingNumber?.toLowerCase().includes(query)
        );
      }
      
      // Pagination
      totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
      const startIndex = (currentPage - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      orders = filteredOrders.slice(startIndex, endIndex);
      orderItems = mockOrderItems;
      
    } catch (err) {
      console.error('Erreur lors du chargement des commandes:', err);
      error = "Une erreur est survenue lors du chargement des commandes.";
    } finally {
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
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mettre à jour localement
      orders = orders.map(order => {
        if (order.id === orderId) {
          return {
            ...order,
            status: 'shipped' as OrderStatus,
            trackingNumber: 'TR' + Math.floor(Math.random() * 1000000000) + 'FR',
            updatedAt: new Date()
          };
        }
        return order;
      });
      
      // Afficher une notification de succès
      // TODO: Implémenter un système de notifications
      alert('Commande marquée comme expédiée');
    } catch (err) {
      console.error('Erreur:', err);
      alert('Une erreur est survenue');
    }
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
      case 'pending':
        return { text: 'En attente', class: 'bg-yellow-100 text-yellow-800' };
      case 'cancelled':
        return { text: 'Annulée', class: 'bg-red-100 text-red-800' };
      default:
        return { text: status, class: 'bg-gray-100 text-gray-800' };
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
    
    <!-- Filtres et recherche -->
    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 mb-8">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <!-- Filtres par statut -->
        <div class="flex flex-wrap gap-2">
          <button 
            class="px-4 py-2 rounded-xl text-sm font-medium {statusFilter === 'all' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
            on:click={() => filterByStatus('all')}
          >
            Toutes
          </button>
          <button 
            class="px-4 py-2 rounded-xl text-sm font-medium {statusFilter === 'pending' ? 'bg-yellow-500 text-white' : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'}"
            on:click={() => filterByStatus('pending')}
          >
            En attente
          </button>
          <button 
            class="px-4 py-2 rounded-xl text-sm font-medium {statusFilter === 'paid' ? 'bg-green-500 text-white' : 'bg-green-100 text-green-800 hover:bg-green-200'}"
            on:click={() => filterByStatus('paid')}
          >
            Payées
          </button>
          <button 
            class="px-4 py-2 rounded-xl text-sm font-medium {statusFilter === 'shipped' ? 'bg-blue-500 text-white' : 'bg-blue-100 text-blue-800 hover:bg-blue-200'}"
            on:click={() => filterByStatus('shipped')}
          >
            Expédiées
          </button>
          <button 
            class="px-4 py-2 rounded-xl text-sm font-medium {statusFilter === 'delivered' ? 'bg-purple-500 text-white' : 'bg-purple-100 text-purple-800 hover:bg-purple-200'}"
            on:click={() => filterByStatus('delivered')}
          >
            Livrées
          </button>
        </div>
        
        <!-- Recherche -->
        <div class="flex items-center">
          <div class="relative">
            <input 
              type="text" 
              placeholder="Rechercher une commande..." 
              class="pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-[#ea580c] focus:border-[#ea580c] w-full md:w-64"
              bind:value={searchQuery}
              on:keyup={(e) => e.key === 'Enter' && handleSearch()}
            />
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
          <button 
            class="ml-2 px-4 py-2 bg-[#ea580c] text-white rounded-xl hover:bg-[#ea580c]/90"
            on:click={handleSearch}
          >
            Rechercher
          </button>
        </div>
      </div>
    </div>
    
    {#if loading}
      <!-- État de chargement -->
      <div class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#ea580c]"></div>
        <p class="mt-4 text-gray-600">Chargement des commandes...</p>
      </div>
    {:else if error}
      <!-- Affichage des erreurs -->
      <div class="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-6 mb-8">
        <div class="flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-red-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p>{error}</p>
        </div>
        <div class="mt-4">
          <Button variant="secondary" on:click={loadOrders}>
            Réessayer
          </Button>
        </div>
      </div>
    {:else if orders.length === 0}
      <!-- Aucune commande -->
      <div class="bg-white border border-gray-200 rounded-2xl p-12 text-center">
        <div class="text-5xl mb-4">📋</div>
        <h3 class="text-xl font-semibold text-gray-900 mb-2">Aucune commande trouvée</h3>
        <p class="text-gray-600 mb-6">
          {#if statusFilter !== 'all' || searchQuery}
            Aucune commande ne correspond à vos critères de recherche.
          {:else}
            Vous n'avez pas encore reçu de commandes.
          {/if}
        </p>
        {#if statusFilter !== 'all' || searchQuery}
          <Button variant="secondary" on:click={() => {
            statusFilter = 'all';
            searchQuery = '';
            loadOrders();
          }}>
            Réinitialiser les filtres
          </Button>
        {/if}
      </div>
    {:else}
      <!-- Liste des commandes -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-gray-50 border-b border-gray-200">
                <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Commande</th>
                <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produits</th>
                <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Livraison</th>
                <th class="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              {#each orders as order}
                <tr class="hover:bg-gray-50">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900">{order.id}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-500">{formatDate(order.createdAt)}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900">Client {order.clientId}</div>
                  </td>
                  <td class="px-6 py-4">
                    <div class="text-sm text-gray-900">
                      {#if orderItems[order.id]}
                        <ul class="list-disc list-inside">
                          {#each orderItems[order.id] as item}
                            <li class="text-sm text-gray-600">
                              {item.quantity} × Produit {item.productId.substring(5)} ({formatCurrency(item.unitPrice)})
                            </li>
                          {/each}
                        </ul>
                      {:else}
                        <span class="text-gray-500">Chargement...</span>
                      {/if}
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900">{formatCurrency(order.totalAmount)}</div>
                    <div class="text-xs text-gray-500">Commission: {formatCurrency(order.platformCommission)}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-2 py-1 text-xs font-medium rounded-full {getStatusBadge(order.status).class}">
                      {getStatusBadge(order.status).text}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900">{getShippingProviderName(order.shippingProvider)}</div>
                    {#if order.trackingNumber}
                      <div class="text-xs text-gray-500">Suivi: {order.trackingNumber}</div>
                    {/if}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div class="flex justify-end space-x-2">
                      {#if order.status === 'paid'}
                        <button 
                          class="text-blue-600 hover:text-blue-900 px-2 py-1 rounded-lg hover:bg-blue-50"
                          on:click={() => markAsShipped(order.id)}
                        >
                          Expédier
                        </button>
                      {/if}
                      <button class="text-gray-600 hover:text-gray-900 px-2 py-1 rounded-lg hover:bg-gray-50">
                        Détails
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
          <div class="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div class="flex-1 flex justify-between sm:hidden">
              <button 
                class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 {currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}"
                on:click={() => changePage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Précédent
              </button>
              <button 
                class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 {currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''}"
                on:click={() => changePage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Suivant
              </button>
            </div>
            <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p class="text-sm text-gray-700">
                  Affichage de <span class="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> à <span class="font-medium">{Math.min(currentPage * itemsPerPage, orders.length)}</span> sur <span class="font-medium">{orders.length}</span> résultats
                </p>
              </div>
              <div>
                <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                  <button
                    class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 {currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}"
                    on:click={() => changePage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <span class="sr-only">Précédent</span>
                    <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" />
                    </svg>
                  </button>
                  
                  {#each Array(totalPages) as _, i}
                    <button
                      class="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium {currentPage === i + 1 ? 'text-[#ea580c] bg-[#ea580c]/10 border-[#ea580c]/20' : 'text-gray-700 hover:bg-gray-50'}"
                      on:click={() => changePage(i + 1)}
                    >
                      {i + 1}
                    </button>
                  {/each}
                  
                  <button
                    class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 {currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''}"
                    on:click={() => changePage(currentPage + 1)}
                    disabled={currentPage === totalPages}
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
      </div>
    {/if}
  </div>
</div>
