import { ConflictException } from '@nestjs/common';
import * as argon2 from 'argon2';

import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';

vi.mock('argon2', () => ({
  argon2id: 2,
  hash: vi.fn(),
  verify: vi.fn(),
}));

describe('AuthService', () => {
  const prisma = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };
  const jwtService = {
    signAsync: vi.fn(),
  };

  const user = {
    id: 'user-1',
    name: 'MERQURY User',
    email: 'user@example.com',
    passwordHash: 'argon2id-hash',
    preferredCurrency: 'USD',
    locale: 'en',
    appearanceTheme: 'system',
    emailVerifiedAt: null,
    createdAt: new Date('2026-12-12T00:00:00.000Z'),
    updatedAt: new Date('2026-12-12T00:00:00.000Z'),
  };

  let service: AuthService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AuthService(
      prisma as unknown as PrismaService,
      jwtService as never,
    );
  });

  it('normalizes registration details, hashes with Argon2id, and returns a safe user profile', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue(user);
    vi.mocked(argon2.hash).mockResolvedValue('argon2id-hash');
    jwtService.signAsync.mockResolvedValue('signed-jwt');

    const result = await service.register({
      name: '  MERQURY User  ',
      email: ' USER@EXAMPLE.COM ',
      password: 'StrongPass123',
      preferredCurrency: 'USD',
    });

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'user@example.com' },
    });
    expect(argon2.hash).toHaveBeenCalledWith('StrongPass123', {
      type: argon2.argon2id,
    });
    expect(prisma.user.create).toHaveBeenCalledWith({
      data: {
        name: 'MERQURY User',
        email: 'user@example.com',
        passwordHash: 'argon2id-hash',
        preferredCurrency: 'USD',
      },
    });
    expect(result).toMatchObject({
      accessToken: 'signed-jwt',
      tokenType: 'Bearer',
      user: {
        id: 'user-1',
        name: 'MERQURY User',
        email: 'user@example.com',
        preferredCurrency: 'USD',
        appearanceTheme: 'system',
      },
    });
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('rejects an already registered email without hashing or writing', async () => {
    prisma.user.findUnique.mockResolvedValue(user);

    await expect(
      service.register({
        name: 'Other User',
        email: 'USER@example.com',
        password: 'StrongPass123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(argon2.hash).not.toHaveBeenCalled();
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('maps a concurrent duplicate email insert to a conflict', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockRejectedValue({ code: 'P2002' });
    vi.mocked(argon2.hash).mockResolvedValue('argon2id-hash');

    await expect(
      service.register({
        name: 'MERQURY User',
        email: 'user@example.com',
        password: 'StrongPass123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it('changes a password only after verifying the current password and uses Argon2id', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-1',
      passwordHash: 'current-hash',
    });
    prisma.user.update.mockResolvedValue({ id: 'user-1' });
    vi.mocked(argon2.verify).mockResolvedValue(true);
    vi.mocked(argon2.hash).mockResolvedValue('new-argon2id-hash');

    await expect(
      service.changePassword('user-1', {
        currentPassword: 'CurrentPass123',
        newPassword: 'DifferentPass456',
      }),
    ).resolves.toEqual({ message: 'Password updated successfully' });

    expect(argon2.verify).toHaveBeenCalledWith(
      'current-hash',
      'CurrentPass123',
    );
    expect(argon2.hash).toHaveBeenCalledWith('DifferentPass456', {
      type: argon2.argon2id,
    });
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { passwordHash: 'new-argon2id-hash' },
      select: { id: true },
    });
  });

  it('does not update a password when the current password is incorrect', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-1',
      passwordHash: 'current-hash',
    });
    vi.mocked(argon2.verify).mockResolvedValue(false);

    await expect(
      service.changePassword('user-1', {
        currentPassword: 'WrongPass123',
        newPassword: 'DifferentPass456',
      }),
    ).rejects.toMatchObject({ status: 401 });

    expect(argon2.hash).not.toHaveBeenCalled();
    expect(prisma.user.update).not.toHaveBeenCalled();
  });
});
