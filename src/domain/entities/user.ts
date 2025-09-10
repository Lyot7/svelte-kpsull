// Entité User du domaine métier KPSULL
export interface User {
  id: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  phone?: string;
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type UserRole = 'client' | 'creator';

export interface CreateUserData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  phone?: string;
}

export interface UpdateUserData {
  firstName?: string;
  lastName?: string;
  phone?: string;
}

// Méthodes métier pour l'entité User
export class UserEntity {
  constructor(private user: User) {}

  get fullName(): string {
    return `${this.user.firstName} ${this.user.lastName}`;
  }

  get isCreator(): boolean {
    return this.user.role === 'creator';
  }

  get isClient(): boolean {
    return this.user.role === 'client';
  }

  canCreateProducts(): boolean {
    return this.isCreator && this.user.isEmailVerified;
  }

  canMakePurchases(): boolean {
    return this.isClient && this.user.isEmailVerified;
  }

  static create(data: CreateUserData): Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'isEmailVerified'> {
    return {
      email: data.email,
      role: data.role,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      isEmailVerified: false
    };
  }
}
