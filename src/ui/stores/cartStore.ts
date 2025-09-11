import { writable, get } from 'svelte/store';

// Interface pour les éléments du panier
export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  stock: number;
}

// Interface pour les données de l'API
interface ApiCartItem {
  id: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: string;
    images: string[] | null;
    isActive: boolean;
  };
}

// Créer le store du panier
const createCartStore = () => {
  // Initialiser le store
  const { subscribe, set, update } = writable<CartItem[]>([]);
  
  // Fonction utilitaire pour synchroniser avec localStorage
  const syncWithLocalStorage = (items: CartItem[], action: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('cart', JSON.stringify(items));
      console.log(`Panier synchronisé avec localStorage (${action}):`, items.length, 'articles');
    }
  };

  return {
    subscribe,
    
    // Ajouter un produit au panier
    addItem: (product: {
      id: string;
      name: string;
      price: number;
      stock: number;
      images?: string[];
    }) => {
      update(items => {
        // Vérifier si le produit est déjà dans le panier
        const existingItem = items.find(item => item.productId === product.id);
        
        let newItems;
        if (existingItem) {
          // Mettre à jour la quantité si le produit existe déjà
          newItems = items.map(item => {
            if (item.productId === product.id && item.quantity < product.stock) {
              return { ...item, quantity: item.quantity + 1 };
            }
            return item;
          });
        } else {
          // Ajouter un nouveau produit au panier
          const newItem: CartItem = {
            id: `${product.id}_${Date.now()}`, // ID unique pour l'élément du panier
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.images && product.images.length > 0 ? product.images[0] : '/placeholder-product.jpg',
            stock: product.stock
          };
          
          newItems = [...items, newItem];
        }
        
        // Sauvegarder dans localStorage
        syncWithLocalStorage(newItems, 'addItem');
        
        return newItems;
      });
    },
    
    // Augmenter la quantité d'un produit
    increaseQuantity: (id: string) => {
      update(items => {
        const newItems = items.map(item => {
          if (item.id === id && item.quantity < item.stock) {
            return { ...item, quantity: item.quantity + 1 };
          }
          return item;
        });
        
        // Sauvegarder dans localStorage
        syncWithLocalStorage(newItems, 'increaseQuantity');
        
        return newItems;
      });
      
      return get({ subscribe });
    },
    
    // Diminuer la quantité d'un produit
    decreaseQuantity: (id: string) => {
      update(items => {
        const newItems = items.map(item => {
          if (item.id === id && item.quantity > 1) {
            return { ...item, quantity: item.quantity - 1 };
          }
          return item;
        });
        
        // Sauvegarder dans localStorage
        syncWithLocalStorage(newItems, 'decreaseQuantity');
        
        return newItems;
      });
      
      return get({ subscribe });
    },
    
    // Supprimer un produit du panier
    removeItem: (id: string) => {
      update(items => {
        const itemToRemove = items.find(item => item.id === id);
        const newItems = items.filter(item => item.id !== id);
        
        // Sauvegarder dans localStorage
        syncWithLocalStorage(newItems, 'removeItem');
        
        if (itemToRemove) {
          console.log('Produit supprimé localement:', itemToRemove.name, 'ID:', id);
          console.log('Panier après suppression locale:', newItems.length, 'articles');
        }
        
        return newItems;
      });
      
      return get({ subscribe });
    },
    
    // Charger le panier depuis localStorage
    loadFromLocalStorage: () => {
      if (typeof window !== 'undefined') {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
          try {
            const parsedCart = JSON.parse(savedCart);
            // Vérifier que tous les éléments ont des prix valides
            const validCart = parsedCart.filter((item: CartItem) => 
              item.price && 
              typeof item.price === 'number' && 
              !isNaN(item.price) && 
              item.price > 0
            );
            set(validCart);
            console.log('Panier chargé depuis localStorage:', validCart.length, 'articles valides');
            
            // Si des éléments invalides ont été trouvés, sauvegarder le panier nettoyé
            if (validCart.length !== parsedCart.length) {
              syncWithLocalStorage(validCart, 'cleanInvalidItems');
              console.log('Panier nettoyé et sauvegardé:', parsedCart.length - validCart.length, 'articles invalides supprimés');
            }
          } catch (e) {
            console.error('Erreur lors du chargement du panier local:', e);
            // En cas d'erreur, vider le panier
            set([]);
            localStorage.removeItem('cart');
          }
        }
      }
    },
    
    // Charger le panier depuis l'API
    loadFromAPI: async () => {
      try {
        const response = await fetch('/api/cart');
        if (response.ok) {
          const data = await response.json();
          
          // Transformer les données de l'API vers le format attendu par le store
          const transformedItems: CartItem[] = data.items.map((apiItem: ApiCartItem) => ({
            id: apiItem.id,
            productId: apiItem.productId,
            name: apiItem.product.name,
            price: parseFloat(apiItem.product.price),
            quantity: apiItem.quantity,
            image: apiItem.product.images && apiItem.product.images.length > 0 ? apiItem.product.images[0] : '/placeholder-product.jpg',
            stock: 999 // Stock par défaut, à améliorer si nécessaire
          }));
          
          // Vérifier que tous les éléments ont des prix valides
          const validItems = transformedItems.filter((item: CartItem) => 
            item.price && 
            typeof item.price === 'number' && 
            !isNaN(item.price) && 
            item.price > 0
          );
          
          // Fusionner avec le panier localStorage au lieu de l'écraser
          const localCart = typeof window !== 'undefined' ? localStorage.getItem('cart') : null;
          if (localCart) {
            try {
              const localItems = JSON.parse(localCart);
              const validLocalItems = localItems.filter((item: CartItem) => 
                item.price && 
                typeof item.price === 'number' && 
                !isNaN(item.price) && 
                item.price > 0
              );
              
              // Fusionner les deux paniers (éviter les doublons)
              const mergedItems = [...validItems];
              validLocalItems.forEach((localItem: CartItem) => {
                const exists = mergedItems.find(apiItem => apiItem.productId === localItem.productId);
                if (!exists) {
                  mergedItems.push(localItem);
                }
              });
              
              set(mergedItems);
              // Sauvegarder le panier fusionné
              syncWithLocalStorage(mergedItems, 'mergeWithAPI');
            } catch {
              // En cas d'erreur avec le localStorage, utiliser seulement l'API
              set(validItems);
            }
          } else {
            set(validItems);
          }
        } else {
          throw new Error('Erreur lors du chargement du panier');
        }
      } catch (error) {
        console.error('Erreur lors du chargement du panier:', error);
        // En cas d'erreur API, garder le panier localStorage
        if (typeof window !== 'undefined') {
          const savedCart = localStorage.getItem('cart');
          if (savedCart) {
            try {
              const parsedCart = JSON.parse(savedCart);
              const validCart = parsedCart.filter((item: CartItem) => 
                item.price && 
                typeof item.price === 'number' && 
                !isNaN(item.price) && 
                item.price > 0
              );
              set(validCart);
              syncWithLocalStorage(validCart, 'fallbackFromAPI');
            } catch {
              // Ignorer les erreurs de parsing
            }
          }
        }
      }
    },
    
    // Mettre à jour la quantité via l'API
    updateQuantityAPI: async (id: string, quantity: number) => {
      try {
        // Trouver l'élément dans le store pour obtenir le productId
        const currentItems = get({ subscribe });
        const item = currentItems.find(item => item.id === id);
        
        if (!item) {
          console.error('Élément non trouvé dans le panier:', id);
          return;
        }
        
        const response = await fetch('/api/cart', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId: item.productId, quantity })
        });
        
        if (response.ok) {
          // Mettre à jour le store local après succès API
          update(items => {
            const newItems = items.map(item => {
              if (item.id === id) {
                return { ...item, quantity };
              }
              return item;
            });
            
            // Sauvegarder dans localStorage
            syncWithLocalStorage(newItems, 'updateQuantityAPI');
            
            return newItems;
          });
        }
      } catch (error) {
        console.error('Erreur lors de la mise à jour de la quantité:', error);
      }
    },
    
    // Supprimer un produit via l'API
    removeItemAPI: async (id: string) => {
      try {
        // Trouver l'élément dans le store pour obtenir le productId
        const currentItems = get({ subscribe });
        const item = currentItems.find(item => item.id === id);
        
        if (!item) {
          console.error('Élément non trouvé dans le panier:', id);
          return;
        }
        
        const response = await fetch('/api/cart', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId: item.productId })
        });
        
        if (response.ok) {
          // Mettre à jour le store local après succès API
          update(items => {
            const newItems = items.filter(item => item.id !== id);
            
            // Sauvegarder dans localStorage
            syncWithLocalStorage(newItems, 'removeItemAPI');
            
            console.log('Produit supprimé avec succès:', item.name, 'ID:', id);
            console.log('Panier après suppression:', newItems.length, 'articles');
            
            return newItems;
          });
        } else {
          console.error('Erreur API lors de la suppression:', response.status, response.statusText);
        }
      } catch (error) {
        console.error('Erreur lors de la suppression du produit:', error);
      }
    },
    
    // Vider le panier
    clear: () => {
      set([]);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('cart');
        console.log('Panier vidé et localStorage nettoyé');
      }
    },
    
    // Nettoyer le panier (supprimer seulement les éléments invalides)
    clean: () => {
      update(items => {
        const validItems = items.filter(item => 
          item.price && 
          typeof item.price === 'number' && 
          !isNaN(item.price) && 
          item.price > 0 &&
          item.name &&
          item.productId
        );
        
        // Sauvegarder le panier nettoyé seulement s'il y a eu des changements
        if (validItems.length !== items.length) {
          syncWithLocalStorage(validItems, 'clean');
          console.log(`Panier nettoyé: ${items.length - validItems.length} éléments invalides supprimés`);
        }
        
        return validItems;
      });
    },
    
    // Forcer la synchronisation avec localStorage
    forceSync: () => {
      const currentItems = get({ subscribe });
      syncWithLocalStorage(currentItems, 'forceSync');
      console.log('Synchronisation forcée avec localStorage:', currentItems.length, 'articles');
    },
    
    // Vérifier l'état de synchronisation
    checkSyncStatus: () => {
      if (typeof window === 'undefined') return { synced: true, message: 'Server-side' };
      
      const currentItems = get({ subscribe });
      const storedCart = localStorage.getItem('cart');
      
      if (!storedCart) {
        return { synced: false, message: 'Aucun panier dans localStorage' };
      }
      
      try {
        const storedItems = JSON.parse(storedCart);
        const synced = JSON.stringify(currentItems) === JSON.stringify(storedItems);
        return { 
          synced, 
          message: synced ? 'Synchronisé' : 'Désynchronisé',
          currentCount: currentItems.length,
          storedCount: storedItems.length
        };
      } catch (e) {
        console.error('Erreur de parsing localStorage:', e);
        return { synced: false, message: 'Erreur de parsing localStorage' };
      }
    },
    
    // Transférer le panier local vers l'API utilisateur avec fusion intelligente
    transferToUser: async function() {
      if (typeof window === 'undefined') return;
      
      const localCart = localStorage.getItem('cart');
      if (!localCart) {
        // Pas de panier local, juste charger le panier utilisateur
        await this.loadFromAPI();
        return;
      }
      
      try {
        const localCartItems = JSON.parse(localCart);
        
        // D'abord, charger le panier utilisateur existant
        const apiResponse = await fetch('/api/cart');
        let userCartItems: CartItem[] = [];
        
        if (apiResponse.ok) {
          const data = await apiResponse.json();
          userCartItems = data.items.map((apiItem: ApiCartItem) => ({
            id: apiItem.id,
            productId: apiItem.productId,
            name: apiItem.product.name,
            price: parseFloat(apiItem.product.price),
            quantity: apiItem.quantity,
            image: apiItem.product.images && apiItem.product.images.length > 0 ? apiItem.product.images[0] : '/placeholder-product.jpg',
            stock: 999
          }));
        }
        
        console.log('Panier local:', localCartItems.length, 'articles');
        console.log('Panier utilisateur existant:', userCartItems.length, 'articles');
        
        // Si l'utilisateur a déjà des articles, fusionner les paniers
        if (userCartItems.length > 0 && localCartItems.length > 0) {
          console.log('Fusion des paniers local et utilisateur...');
          
          // Fusionner les paniers (éviter les doublons)
          const mergedItems = [...userCartItems];
          localCartItems.forEach((localItem: CartItem) => {
            const existingItem = mergedItems.find(item => item.productId === localItem.productId);
            if (existingItem) {
              // Produit déjà dans le panier utilisateur, additionner les quantités
              existingItem.quantity += localItem.quantity;
              console.log(`Quantité fusionnée pour ${localItem.name}: ${existingItem.quantity}`);
            } else {
              // Nouveau produit, l'ajouter
              mergedItems.push(localItem);
              console.log(`Nouveau produit ajouté: ${localItem.name}`);
            }
          });
          
          // Mettre à jour le panier utilisateur avec les articles fusionnés
          for (const item of mergedItems) {
            const existingUserItem = userCartItems.find(userItem => userItem.productId === item.productId);
            if (existingUserItem) {
              // Mettre à jour la quantité
              await fetch('/api/cart', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ productId: item.productId, quantity: item.quantity })
              });
            } else {
              // Ajouter le nouveau produit
              await fetch('/api/cart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ productId: item.productId, quantity: item.quantity })
              });
            }
          }
          
          // Recharger le panier final depuis l'API
          await this.loadFromAPI();
          console.log('Fusion terminée, panier rechargé depuis l\'API');
          
        } else if (localCartItems.length > 0) {
          // Pas de panier utilisateur, transférer directement le panier local
          const response = await fetch('/api/cart/transfer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ localCartItems })
          });
          
          if (response.ok) {
            const result = await response.json();
            console.log('Panier local transféré:', result);
            
            // Recharger le panier depuis l'API
            await this.loadFromAPI();
          }
        } else {
          // Pas de panier local, juste charger le panier utilisateur
          await this.loadFromAPI();
        }
        
        // Vider le panier local après transfert/fusion
        localStorage.removeItem('cart');
        console.log('Panier local vidé après transfert/fusion');
        
      } catch (error) {
        console.error('Erreur lors du transfert/fusion du panier:', error);
        // En cas d'erreur, charger le panier local
        this.loadFromLocalStorage();
      }
    },
    
    // Gérer la déconnexion (vider le panier utilisateur et charger le panier local)
    handleLogout: function() {
      console.log('Déconnexion détectée, basculement vers le panier local');
      
      // Vider le panier utilisateur du store
      set([]);
      
      // Charger le panier local s'il existe
      this.loadFromLocalStorage();
      
      console.log('Basculement vers le panier local terminé');
    }
  };
};

// Exporter le store
export const cartStore = createCartStore();

// Initialiser le panier au démarrage de l'application
if (typeof window !== 'undefined') {
  // Au démarrage, charger le panier local (pour les utilisateurs non connectés)
  // Le panier utilisateur sera chargé automatiquement lors de la connexion
  cartStore.loadFromLocalStorage();
  console.log('Panier initialisé au démarrage (mode local)');
}

// Fonction pour calculer le total du panier
export function calculateCartTotal(items: CartItem[]): number {
  const total = items.reduce((total, item) => total + (item.price * item.quantity), 0);
  return Math.round(total * 100) / 100; // Éviter les erreurs de précision flottante
}

// Fonction pour compter le nombre d'articles dans le panier
export function countCartItems(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}
