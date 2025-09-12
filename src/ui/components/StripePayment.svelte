<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { getStripe, defaultStripeOptions } from '$lib/client/stripe';
  import { cartStore } from '$ui/stores/cartStore';
  import Button from './Button.svelte';
  import { env } from '$env/dynamic/public';
  import { getDomain } from '$lib/utils/domain';

  export let user: any;
  export let onSuccess: () => void = () => {};
  export let onError: (error: string) => void = () => {};

  let stripe: any = null;
  let elements: any = null;
  let paymentElement: any = null;
  let isLoading = false;
  let clientSecret = '';

  onMount(async () => {
    try {
      stripe = await getStripe();
      if (!stripe) {
        throw new Error('Stripe non initialisé');
      }
    } catch (err) {
      console.error('Erreur initialisation Stripe:', err);
      onError('Erreur d\'initialisation du système de paiement');
    }
  });

  onDestroy(() => {
    if (paymentElement) {
      paymentElement.destroy();
    }
  });

  async function createPaymentIntent() {
    if (!user) {
      onError('Vous devez être connecté pour effectuer un paiement');
      return;
    }

    const cartItems = $cartStore;
    if (cartItems.length === 0) {
      onError('Votre panier est vide');
      return;
    }

    isLoading = true;

    try {
      const response = await fetch('/api/payments/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cartItems,
          shippingAddress: {
            // TODO: Récupérer l'adresse de livraison depuis un formulaire
            street: '123 Rue Example',
            city: 'Paris',
            postalCode: '75001',
            country: 'FR',
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la création du paiement');
      }

      const { clientSecret: secret, amount, commission } = await response.json();
      clientSecret = secret;

      // Créer les éléments de paiement
      elements = stripe.elements({
        clientSecret: secret,
        appearance: defaultStripeOptions.appearance,
      });

      paymentElement = elements.create('payment');
      paymentElement.mount('#payment-element');

      // Afficher les détails du paiement
      const totalElement = document.getElementById('payment-total');
      if (totalElement) {
        totalElement.innerHTML = `
          <div class="space-y-2">
            <div class="flex justify-between">
              <span>Sous-total:</span>
              <span>${(amount - commission).toFixed(2)}€</span>
            </div>
            <div class="flex justify-between">
              <span>Commission KPSULL (5%):</span>
              <span>${commission.toFixed(2)}€</span>
            </div>
            <div class="flex justify-between font-bold text-lg border-t pt-2">
              <span>Total:</span>
              <span>${amount.toFixed(2)}€</span>
            </div>
          </div>
        `;
      }
    } catch (err) {
      console.error('Erreur création payment intent:', err);
      onError('Erreur lors de la préparation du paiement');
    } finally {
      isLoading = false;
    }
  }

  async function handlePayment() {
    if (!stripe || !elements || !clientSecret) {
      onError('Système de paiement non initialisé');
      return;
    }

    isLoading = true;

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${getDomain()}/orders?payment=success`,
        },
      });

      if (error) {
        onError(error.message);
      } else {
        onSuccess();
      }
    } catch (err) {
      console.error('Erreur paiement:', err);
      onError('Erreur lors du traitement du paiement');
    } finally {
      isLoading = false;
    }
  }
</script>

<div class="max-w-md mx-auto p-6 bg-white rounded-2xl shadow-lg">
  <h2 class="text-2xl font-bold text-gray-900 mb-6">Finaliser votre commande</h2>

  {#if !clientSecret}
    <div class="text-center">
      <p class="text-gray-600 mb-4">
        Total de votre panier: <span class="font-bold">{$cartStore.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2)}€</span>
      </p>
      <Button
        variant="primary"
        size="lg"
        disabled={isLoading}
        on:click={createPaymentIntent}
      >
        {isLoading ? 'Préparation...' : 'Procéder au paiement'}
      </Button>
    </div>
  {:else}
    <div class="space-y-6">
      <!-- Détails du paiement -->
      <div id="payment-total" class="bg-gray-50 p-4 rounded-lg"></div>

      <!-- Élément de paiement Stripe -->
      <div id="payment-element" class="p-4 border rounded-lg"></div>

      <!-- Bouton de paiement -->
      <Button
        variant="primary"
        size="lg"
        disabled={isLoading}
        on:click={handlePayment}
      >
        {isLoading ? 'Traitement...' : 'Payer maintenant'}
      </Button>

      <p class="text-xs text-gray-500 text-center">
        Paiement sécurisé par Stripe
      </p>
    </div>
  {/if}
</div>
