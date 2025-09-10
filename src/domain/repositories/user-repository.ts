// Repository interface pour User - Clean Architecture
import type { User, CreateUserData, UpdateUserData } from '../entities/user';

export interface UserRepository {
  // Création et authentification
  create(data: CreateUserData): Promise<string>;
  authenticate(email: string, password: string): Promise<User | null>;
  
  // Récupération
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  
  // Mise à jour
  update(id: string, data: UpdateUserData): Promise<void>;
  verifyEmail(id: string): Promise<void>;
  
  // Suppression
  delete(id: string): Promise<void>;
  
  // Recherche
  findByRole(role: 'client' | 'creator'): Promise<User[]>;
  searchByName(query: string): Promise<User[]>;
}
