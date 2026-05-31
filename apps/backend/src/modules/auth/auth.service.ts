import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { authRepository } from './auth.repository';
import { AppError } from '../../utils/AppError';
import { env } from '../../config/env';
import { User } from '../../types/shared';
import { RegisterInput, LoginInput } from './auth.validator';

const SALT_ROUNDS = 12;

class AuthService {
  async register(input: RegisterInput): Promise<{ user: User; token: string }> {
    const existing = await authRepository.findByEmail(input.email);
    if (existing) {
      throw AppError.conflict('An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const created = await authRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    const user = authRepository.toPublic(created);
    const token = this.signToken(user.id, user.email);
    return { user, token };
  }

  async login(input: LoginInput): Promise<{ user: User; token: string }> {
    const found = await authRepository.findByEmail(input.email);
    if (!found) {
      throw AppError.unauthorized('Invalid email or password.');
    }

    const isMatch = await bcrypt.compare(input.password, found.passwordHash);
    if (!isMatch) {
      throw AppError.unauthorized('Invalid email or password.');
    }

    const user = authRepository.toPublic(found);
    const token = this.signToken(user.id, user.email);
    return { user, token };
  }

  async getMe(userId: string): Promise<User> {
    const found = await authRepository.findById(userId);
    if (!found) {
      throw AppError.notFound('User not found.');
    }
    return authRepository.toPublic(found);
  }

  private signToken(userId: string, email: string): string {
    return jwt.sign({ userId, email }, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN,
    } as jwt.SignOptions);
  }
}

export const authService = new AuthService();
