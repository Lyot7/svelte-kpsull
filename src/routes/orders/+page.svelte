<script lang="ts">
  import Button from '../../ui/components/Button.svelte';
  import Badge from '../../ui/components/Badge.svelte';
  
  // Données du serveur
  export let data;
  
  // Formater le prix
  function formatPrice(price: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  }
  
  // Formater la date
  function formatDate(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  }
  
  // Obtenir la couleur du badge selon le statut
  function getStatusColor(status: string): string {
    switch (status) {
      case 'pending':
        return 'yellow';
      case 'confirmed':
        return 'blue';
      case 'shipped':
        return 'purple';
      case 'delivered':
        return 'green';
      case 'cancelled':
        return 'red';
      default:
        return 'gray';
    }
  }
  
  // Obtenir le libellé du statut
  function getStatusLabel(status: string): string {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'confirmed':
        return 'Confirmée';
      case 'shipped':
        return 'Expédiée';
      case 'delivered':
        return 'Livrée';
      case 'cancelled':
        return 'Annulée';
      default:
        return status;
    }
  }
  
  // Calculer le total d'une commande
  function calculateOrderTotal(order: any): number {
    return order.items.reduce((total: number, item: any) => {
      return total + (item.price * item.quantity);
    }, 0);
  }
</script>

<svelte:head>
  <title>Mes Commandes | KPSULL</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    
    <!-- En-tête -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Mes Commandes</h1>
      <p class="mt-2 text-gray-600">Suivez l'état de vos commandes et retrouvez vos achats.</p>
    </div>
    
    <!-- Navigation -->
    <div class="mb-8">
      <nav class="flex space-x-8">
        <a href="/account" class="flex items-center p-3 hover:bg-gray-50 rounded-xl transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span class="text-gray-700">Mon compte</span>
        </a>
        <a href="/orders" class="flex items-center p-3 bg-[#ea580c] text-white rounded-xl">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <span>Mes commandes</span>
        </a>
      </nav>
    </div>
    
    <!-- Liste des commandes -->
    {#if data.orders.length === 0}
      <div class="text-center py-12">
        <svg xmlns="http://www.w3.org/2000/svg" class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">Aucune commande</h3>
        <p class="mt-1 text-sm text-gray-500">Vous n'avez pas encore passé de commande.</p>
        <div class="mt-6">
          <Button variant="primary" href="/">
            Découvrir nos créations
          </Button>
        </div>
      </div>
    {:else}
      <div class="space-y-6">
        {#each data.orders as order}
          <div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            
            <!-- En-tête de la commande -->
            <div class="px-6 py-4 border-b border-gray-200">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-4">
                  <div>
                    <h3 class="text-lg font-semibold text-gray-900">
                      Commande #{order.id.slice(-8)}
                    </h3>
                    <p class="text-sm text-gray-500">
                      Passée le {formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>
                <div class="flex items-center space-x-4">
                  <Badge variant={getStatusColor(order.status) as any}>
                    {getStatusLabel(order.status)}
                  </Badge>
                  <div class="text-right">
                    <p class="text-lg font-semibold text-gray-900">
                      {formatPrice(calculateOrderTotal(order))}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Articles de la commande -->
            <div class="px-6 py-4">
              <div class="space-y-4">
                {#each order.items as item}
                  <div class="flex items-center space-x-4">
                    <!-- Image du produit -->
                    <div class="flex-shrink-0">
                      {#if item.product.images && item.product.images.length > 0}
                        <img 
                          src={item.product.images[0]} 
                          alt={item.product.name}
                          class="w-16 h-16 object-cover rounded-lg"
                        />
                      {:else}
                        <div class="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      {/if}
                    </div>
                    
                    <!-- Détails du produit -->
                    <div class="flex-1 min-w-0">
                      <h4 class="text-sm font-medium text-gray-900 truncate">
                        {item.product.name}
                      </h4>
                      <p class="text-sm text-gray-500">
                        Par {item.creator.firstName} {item.creator.lastName}
                      </p>
                      <p class="text-sm text-gray-500">
                        Quantité: {item.quantity}
                      </p>
                    </div>
                    
                    <!-- Prix -->
                    <div class="text-right">
                      <p class="text-sm font-medium text-gray-900">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                      <p class="text-xs text-gray-500">
                        {formatPrice(item.price)} × {item.quantity}
                      </p>
                    </div>
                  </div>
                {/each}
              </div>
            </div>
            
            <!-- Actions -->
            <div class="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <div class="flex items-center justify-between">
                <div class="text-sm text-gray-500">
                  {#if order.shippingAddress}
                    <p>Livraison: {order.shippingAddress}</p>
                  {/if}
                </div>
                <div class="flex space-x-3">
                  <Button variant="ghost" size="sm">
                    Voir les détails
                  </Button>
                  {#if order.status === 'delivered'}
                    <Button variant="primary" size="sm">
                      Noter le vendeur
                    </Button>
                  {/if}
                </div>
              </div>
            </div>
          </div>
        {/each}
      </div>
    {/if}
  </div>
</div>
