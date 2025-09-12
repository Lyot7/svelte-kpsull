/**
 * Helpers pour la gestion des formulaires - KPSULL
 * Centralise la logique commune des formulaires
 */

import { invalidateAll } from '$app/navigation';
import { cartStore } from '../../ui/stores/cartStore';
import type { ValidationErrors } from './validation';

// Types pour les réponses API
export interface ApiResponse<T = unknown> {
  success?: boolean;
  error?: string;
  message?: string;
  data?: T;
  user?: {
    id: string;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
    isEmailVerified: boolean;
  };
}

// Types pour les états de formulaire
export interface FormState {
  loading: boolean;
  error: string;
  success: string;
  errors: ValidationErrors;
}

// Helper pour initialiser l'état d'un formulaire
export function createFormState(): FormState {
  return {
    loading: false,
    error: '',
    success: '',
    errors: {}
  };
}

// Helper pour gérer les réponses API
export async function handleApiResponse<T>(
  response: Response,
  onSuccess?: (data: T) => void | Promise<void>,
  onError?: (error: string) => void
): Promise<{ success: boolean; data?: T; error?: string }> {
  try {
    const result: ApiResponse<T> = await response.json();
    
    if (response.ok && result.success !== false) {
      if (onSuccess && result.data) {
        await onSuccess(result.data);
      }
      return { success: true, data: result.data };
    } else {
      const errorMessage = result.error || result.message || 'Une erreur est survenue';
      if (onError) {
        onError(errorMessage);
      }
      return { success: false, error: errorMessage };
    }
  } catch {
    const errorMessage = 'Erreur de connexion au serveur';
    if (onError) {
      onError(errorMessage);
    }
    return { success: false, error: errorMessage };
  }
}

// Helper pour les requêtes API avec gestion d'erreur
export async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  onSuccess?: (data: T) => void | Promise<void>,
  onError?: (error: string) => void
): Promise<{ success: boolean; data?: T; error?: string }> {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });
    
    return await handleApiResponse(response, onSuccess, onError);
  } catch {
    const errorMessage = 'Erreur de connexion au serveur';
    if (onError) {
      onError(errorMessage);
    }
    return { success: false, error: errorMessage };
  }
}

// Helper pour la gestion de l'authentification
export class AuthHelpers {
  static async handleLogin(
    email: string,
    password: string,
    onError?: (error: string) => void
  ): Promise<boolean> {
    const result = await apiRequest<ApiResponse>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password })
      },
      async (data) => {
        // Transférer le panier local vers l'utilisateur connecté
        try {
          await cartStore.transferToUser();
        } catch (cartError) {
          console.error('Erreur lors du transfert du panier:', cartError);
          // Ne pas bloquer la connexion si le transfert échoue
        }
        
        // Recharger les données du layout (header)
        await invalidateAll();
        
        // Redirection selon le rôle
        if (data.user?.role === 'creator') {
          window.location.href = '/creator/dashboard';
        } else {
          // Redirection immédiate vers l'accueil
          window.location.href = '/';
        }
      },
      onError
    );
    
    return result.success;
  }

  static async handleRegister(
    userData: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      confirmPassword: string;
      phone?: string;
      role: string;
      acceptTerms: boolean;
    },
    onError?: (error: string) => void
  ): Promise<boolean> {
    const result = await apiRequest<ApiResponse>(
      '/api/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(userData)
      },
      async () => {
        // Transférer le panier local vers l'utilisateur connecté
        try {
          await cartStore.transferToUser();
        } catch (cartError) {
          console.error('Erreur lors du transfert du panier:', cartError);
          // Ne pas bloquer l'inscription si le transfert échoue
        }
        
        // Recharger les données du layout (header)
        await invalidateAll();
        
        // Redirection selon le rôle
        if (userData.role === 'creator') {
          window.location.href = '/creator/dashboard';
        } else {
          // Redirection immédiate vers l'accueil
          window.location.href = '/';
        }
      },
      onError
    );
    
    return result.success;
  }

  static async handleLogout(): Promise<void> {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      // Gérer la déconnexion du panier (basculer vers le panier local)
      cartStore.handleLogout();
      // Recharger complètement la page pour afficher la hero section
      window.location.href = '/';
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  }
}

// Helper pour la gestion des erreurs spécifiques
export class ErrorHelpers {
  static async checkEmailExists(email: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/auth/check-email?email=${encodeURIComponent(email)}`);
      const result = await response.json();
      return result.exists || false;
    } catch (error) {
      console.error('Erreur lors de la vérification de l\'email:', error);
      return false;
    }
  }

  static async getSpecificAuthError(
    email: string,
    genericError: string
  ): Promise<{ emailError?: string; passwordError?: string; genericError?: string }> {
    if (genericError === 'Email ou mot de passe incorrect') {
      const emailExists = await this.checkEmailExists(email);
      
      if (emailExists) {
        return { passwordError: 'Mot de passe incorrect' };
      } else {
        return { emailError: 'Aucun compte associé à cette adresse email' };
      }
    }
    
    return { genericError };
  }
}

// Helper pour la gestion des messages
export class MessageHelpers {
  static showSuccess(message: string, setSuccess: (message: string) => void): void {
    setSuccess(message);
    setTimeout(() => setSuccess(''), 5000);
  }

  static showError(message: string, setError: (message: string) => void): void {
    setError(message);
    setTimeout(() => setError(''), 5000);
  }
}

// Helper pour la gestion des états de chargement
export class LoadingHelpers {
  static async withLoading<T>(
    loadingSetter: (loading: boolean) => void,
    asyncOperation: () => Promise<T>
  ): Promise<T> {
    loadingSetter(true);
    try {
      return await asyncOperation();
    } finally {
      loadingSetter(false);
    }
  }
}
