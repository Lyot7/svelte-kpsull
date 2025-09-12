/**
 * Utilitaires de validation réutilisables - KPSULL
 * Respect du Clean Architecture et élimination des duplications
 */

// Types pour les erreurs de validation
export interface ValidationErrors {
  [key: string]: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationErrors;
}

// Regex patterns réutilisables
export const VALIDATION_PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^(\+\d{1,3})?[\s.-]?\d{9,10}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
  postalCode: /^\d{5}$/,
  slug: /^[a-z0-9]+(?:-[a-z0-9]+)*$/
} as const;

// Patterns de validation pour les numéros de téléphone par pays
const PHONE_PATTERNS = {
  'FR': /^(\+33|0)[1-9](\d{8})$/,
  'BE': /^(\+32|0)[1-9](\d{7,8})$/,
  'CH': /^(\+41|0)[1-9](\d{8})$/,
  'US': /^(\+1|1)?[2-9]\d{2}[2-9]\d{2}\d{4}$/,
  'GB': /^(\+44|0)[1-9]\d{8,9}$/,
  'DE': /^(\+49|0)[1-9]\d{8,10}$/,
  'ES': /^(\+34|0)[6-9]\d{8}$/,
  'IT': /^(\+39|0)[3-9]\d{8,9}$/,
  'NL': /^(\+31|0)[1-9]\d{8}$/,
  'PT': /^(\+351|0)[1-9]\d{8}$/
} as const;

// Fonction de validation de numéro de téléphone international
export function isValidPhoneNumber(phone: string): boolean {
  if (!phone) return false;
  
  // Nettoyer le numéro
  const cleaned = phone.replace(/\s/g, '');
  
  // Tester contre tous les patterns
  return Object.values(PHONE_PATTERNS).some(pattern => pattern.test(cleaned));
}

// Validateurs individuels
export const validators = {
  required: (value: string | number | boolean, fieldName: string): string | null => {
    if (!value || (typeof value === 'string' && !value.trim())) {
      return `${fieldName} est requis`;
    }
    return null;
  },

  email: (email: string): string | null => {
    if (!email) return 'L\'email est requis';
    if (!VALIDATION_PATTERNS.email.test(email)) {
      return 'Format d\'email invalide';
    }
    return null;
  },

  password: (password: string, minLength: number = 8): string | null => {
    if (!password) return 'Le mot de passe est requis';
    if (password.length < minLength) {
      return `Le mot de passe doit contenir au moins ${minLength} caractères`;
    }
    return null;
  },

  phone: (phone: string, required: boolean = false): string | null => {
    if (!phone && !required) return null;
    if (!phone && required) return 'Le téléphone est requis';
    if (phone && !isValidPhoneNumber(phone)) {
      return 'Format de téléphone invalide';
    }
    return null;
  },

  postalCode: (postalCode: string): string | null => {
    if (!postalCode) return 'Le code postal est requis';
    if (!VALIDATION_PATTERNS.postalCode.test(postalCode)) {
      return 'Format de code postal invalide (5 chiffres)';
    }
    return null;
  },

  passwordsMatch: (password: string, confirmPassword: string): string | null => {
    if (password !== confirmPassword) {
      return 'Les mots de passe ne correspondent pas';
    }
    return null;
  }
};

// Validation de formulaires complets
export const formValidators = {
  // Validation pour les formulaires d'authentification
  auth: {
    login: (data: { email: string; password: string }): ValidationResult => {
      const errors: ValidationErrors = {};
      
      const emailError = validators.email(data.email);
      if (emailError) errors.email = emailError;
      
      const passwordError = validators.required(data.password, 'Le mot de passe');
      if (passwordError) errors.password = passwordError;
      
      return {
        isValid: Object.keys(errors).length === 0,
        errors
      };
    },

    register: (data: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      confirmPassword: string;
      phone?: string;
      acceptTerms: boolean;
    }): ValidationResult => {
      const errors: ValidationErrors = {};
      
      const firstNameError = validators.required(data.firstName, 'Le prénom');
      if (firstNameError) errors.firstName = firstNameError;
      
      const lastNameError = validators.required(data.lastName, 'Le nom');
      if (lastNameError) errors.lastName = lastNameError;
      
      const emailError = validators.email(data.email);
      if (emailError) errors.email = emailError;
      
      const passwordError = validators.password(data.password);
      if (passwordError) errors.password = passwordError;
      
      const confirmPasswordError = validators.passwordsMatch(data.password, data.confirmPassword);
      if (confirmPasswordError) errors.confirmPassword = confirmPasswordError;
      
      // Validation du téléphone (optionnel pour les clients, requis pour les créateurs)
      if (data.phone) {
        const phoneError = validators.phone(data.phone);
        if (phoneError) errors.phone = phoneError;
      }
      
      if (!data.acceptTerms) {
        errors.acceptTerms = 'Vous devez accepter les conditions d\'utilisation';
      }
      
      return {
        isValid: Object.keys(errors).length === 0,
        errors
      };
    }
  },

  // Validation pour les profils utilisateur
  profile: {
    update: (data: {
      firstName: string;
      lastName: string;
      phone?: string;
    }): ValidationResult => {
      const errors: ValidationErrors = {};
      
      const firstNameError = validators.required(data.firstName, 'Le prénom');
      if (firstNameError) errors.firstName = firstNameError;
      
      const lastNameError = validators.required(data.lastName, 'Le nom');
      if (lastNameError) errors.lastName = lastNameError;
      
      const phoneError = validators.phone(data.phone || '', false);
      if (phoneError) errors.phone = phoneError;
      
      return {
        isValid: Object.keys(errors).length === 0,
        errors
      };
    },

    passwordChange: (data: {
      currentPassword: string;
      newPassword: string;
      confirmPassword: string;
    }): ValidationResult => {
      const errors: ValidationErrors = {};
      
      const currentPasswordError = validators.required(data.currentPassword, 'Le mot de passe actuel');
      if (currentPasswordError) errors.currentPassword = currentPasswordError;
      
      const newPasswordError = validators.password(data.newPassword);
      if (newPasswordError) errors.newPassword = newPasswordError;
      
      const confirmPasswordError = validators.passwordsMatch(data.newPassword, data.confirmPassword);
      if (confirmPasswordError) errors.confirmPassword = confirmPasswordError;
      
      return {
        isValid: Object.keys(errors).length === 0,
        errors
      };
    }
  },

  // Validation pour les abonnements
  subscription: {
    form: (data: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      address: string;
      city: string;
      postalCode: string;
    }): ValidationResult => {
      const errors: ValidationErrors = {};
      
      const firstNameError = validators.required(data.firstName, 'Le prénom');
      if (firstNameError) errors.firstName = firstNameError;
      
      const lastNameError = validators.required(data.lastName, 'Le nom');
      if (lastNameError) errors.lastName = lastNameError;
      
      const emailError = validators.email(data.email);
      if (emailError) errors.email = emailError;
      
      const phoneError = validators.phone(data.phone, true);
      if (phoneError) errors.phone = phoneError;
      
      const addressError = validators.required(data.address, 'L\'adresse');
      if (addressError) errors.address = addressError;
      
      const cityError = validators.required(data.city, 'La ville');
      if (cityError) errors.city = cityError;
      
      const postalCodeError = validators.postalCode(data.postalCode);
      if (postalCodeError) errors.postalCode = postalCodeError;
      
      return {
        isValid: Object.keys(errors).length === 0,
        errors
      };
    },

    registerCreator: (data: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      confirmPassword: string;
      phone: string;
      acceptTerms: boolean;
    }): ValidationResult => {
      const errors: ValidationErrors = {};
      
      const firstNameError = validators.required(data.firstName, 'Le prénom');
      if (firstNameError) errors.firstName = firstNameError;
      
      const lastNameError = validators.required(data.lastName, 'Le nom');
      if (lastNameError) errors.lastName = lastNameError;
      
      const emailError = validators.email(data.email);
      if (emailError) errors.email = emailError;
      
      const passwordError = validators.password(data.password);
      if (passwordError) errors.password = passwordError;
      
      const confirmPasswordError = validators.passwordsMatch(data.password, data.confirmPassword);
      if (confirmPasswordError) errors.confirmPassword = confirmPasswordError;
      
      // Validation du téléphone (obligatoire pour les créateurs)
      const phoneError = validators.required(data.phone, 'Le numéro de téléphone') || validators.phone(data.phone);
      if (phoneError) errors.phone = phoneError;
      
      if (!data.acceptTerms) {
        errors.acceptTerms = 'Vous devez accepter les conditions d\'utilisation';
      }
      
      return {
        isValid: Object.keys(errors).length === 0,
        errors
      };
    }
  }
};

// Helper pour nettoyer les erreurs
export function clearValidationErrors(): ValidationErrors {
  return {};
}

// Helper pour vérifier si un formulaire est valide
export function isFormValid(errors: ValidationErrors): boolean {
  return Object.keys(errors).length === 0;
}
