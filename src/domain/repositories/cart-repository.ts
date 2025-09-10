// Repository interface pour Cart - Clean Architecture
import type { CartItem, AddToCartData, UpdateCartItemData, CartItemWithProduct } from '../entities/cart';

export interface CartRepository {
  // CRUD operations
  addItem(data: AddToCartData): Promise<void>;
  updateItem(id: string, data: UpdateCartItemData): Promise<void>;
  removeItem(id: string): Promise<void>;
  clearCart(userId: string): Promise<void>;
  
  // Récupération
  findByUser(userId: string): Promise<CartItemWithProduct[]>;
  findItem(userId: string, productId: string): Promise<CartItem | null>;
  getItemCount(userId: string): Promise<number>;
  
  // Validation
  validateStock(userId: string): Promise<boolean>;
  removeUnavailableItems(userId: string): Promise<void>;
}
