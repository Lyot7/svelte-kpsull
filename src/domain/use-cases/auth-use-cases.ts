// Use Cases pour l'authentification - Clean Architecture
import type { UserRepository } from '../repositories/user-repository';
import type { CreateUserData } from '../entities/user';

export class AuthUseCases {
  constructor(private userRepository: UserRepository) {}

  async registerUser(data: CreateUserData): Promise<{ success: boolean; userId?: string; error?: string }> {
    try {
      // Vérifier si l'email existe déjà
      const existingUser = await this.userRepository.findByEmail(data.email);
      if (existingUser) {
        return { success: false, error: 'Cet email est déjà utilisé' };
      }

      // Valider les données
      if (!this.validateEmail(data.email)) {
        return { success: false, error: 'Email invalide' };
      }

      if (!this.validatePassword(data.password)) {
        return { success: false, error: 'Le mot de passe doit contenir au moins 8 caractères' };
      }

      // Créer l'utilisateur
      const userId = await this.userRepository.create(data);
      return { success: true, userId };
    } catch (error) {
      return { success: false, error: 'Erreur lors de la création du compte' };
    }
  }

  async loginUser(email: string, password: string): Promise<{ success: boolean; user?: any; error?: string }> {
    try {
      const user = await this.userRepository.authenticate(email, password);
      if (!user) {
        return { success: false, error: 'Email ou mot de passe incorrect' };
      }

      return { success: true, user };
    } catch (error) {
      return { success: false, error: 'Erreur lors de la connexion' };
    }
  }

  private validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private validatePassword(password: string): boolean {
    return password.length >= 8;
  }
}
