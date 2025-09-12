/**
 * Types partagés - KPSULL
 * Centralise les types communs pour éviter les duplications
 */

// Types d'utilisateur
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'client' | 'creator';
  isEmailVerified: boolean;
  phone?: string;
  createdAt?: Date;
}

// Types de produit
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number | string; // Accepter string (de la DB) ou number
  images: string[] | null;
  stock: number;
  isActive: boolean;
  slug: string;
  categoryId: string;
  creatorId: string;
  createdAt?: Date;
  updatedAt?: Date;
  creator?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  category?: {
    id: string;
    name: string;
    slug: string;
  };
}

// Types de catégorie
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string;
  emoji?: string;
  children?: Category[];
}

// Types de panier
export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  stock: number;
  images: string[] | null;
}

// Types de commande
export interface Order {
  id: string;
  clientId: string;
  totalAmount: string;
  platformCommission: string;
  shippingCost: string;
  shippingProvider: string;
  shippingAddressId: string;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  stripePaymentIntentId?: string;
  createdAt: Date;
  updatedAt: Date;
  items?: OrderItem[];
  client?: User;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  creatorId: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  product?: Product;
  creator?: User;
}

// Types d'abonnement
export interface Subscription {
  id: string;
  userId: string;
  type: 'monthly' | 'annual';
  status: 'active' | 'cancelled' | 'expired';
  startDate: Date;
  endDate: Date;
  stripeSubscriptionId?: string;
  createdAt: Date;
  updatedAt: Date;
  user?: User;
}

// Types de formulaire
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
  acceptTerms: boolean;
}

export interface ProfileFormData {
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface PasswordChangeFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface SubscriptionFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company?: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

// Types de réponse API
export interface ApiResponse<T = any> {
  success?: boolean;
  error?: string;
  message?: string;
  data?: T;
  user?: User;
}

// Types de pagination
export interface PaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Types de filtres
export interface ProductFilters {
  category?: string;
  subcategory?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  creator?: string;
}

// Types de statistiques
export interface CreatorStats {
  productsCount: number;
  ordersCount: number;
  totalSales: number;
  activeProducts: number;
}

// Types de session
export interface SessionData {
  user: User;
  session: {
    id: string;
    expiresAt: Date;
  };
}

// Types d'erreur
export interface ValidationError {
  field: string;
  message: string;
}

export interface FormErrors {
  [key: string]: string;
}

// Types de composant
export interface ComponentProps {
  class?: string;
  id?: string;
  disabled?: boolean;
  loading?: boolean;
}

// Types de navigation
export interface NavigationItem {
  label: string;
  href: string;
  icon?: string;
  active?: boolean;
  children?: NavigationItem[];
}

// Types de notification
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    handler: () => void;
  };
}

// Types de configuration
export interface AppConfig {
  name: string;
  version: string;
  environment: 'development' | 'staging' | 'production';
  apiUrl: string;
  stripePublishableKey: string;
}

// Types d'événement
export interface AppEvent {
  type: string;
  payload?: any;
  timestamp: Date;
}

// Types de store
export interface StoreState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

// Types de hook
export interface UseFormReturn<T> {
  data: T;
  errors: FormErrors;
  loading: boolean;
  isValid: boolean;
  setData: (data: Partial<T>) => void;
  setError: (field: string, message: string) => void;
  clearErrors: () => void;
  validate: () => boolean;
  submit: () => Promise<boolean>;
}
