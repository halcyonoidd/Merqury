import { BadRequestException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { SettingsService } from './settings.service.js';

describe('SettingsService', () => {
  const prisma = {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  };

  const userSettings = {
    id: 'user-1',
    name: 'MERQURY User',
    email: 'user@example.com',
    preferredCurrency: 'IDR',
    locale: 'en',
    appearanceTheme: 'system',
    createdAt: new Date('2026-12-12T00:00:00.000Z'),
  };

  let service: SettingsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new SettingsService(prisma as unknown as PrismaService);
  });

  it('loads only the authenticated user settings without sensitive fields', async () => {
    prisma.user.findUnique.mockResolvedValue(userSettings);

    await expect(service.findForUser('user-1')).resolves.toEqual(userSettings);
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      select: {
        id: true,
        name: true,
        email: true,
        preferredCurrency: true,
        locale: true,
        appearanceTheme: true,
        createdAt: true,
      },
    });
  });

  it('saves only provided settings for the authenticated user', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'user-1' });
    prisma.user.update.mockResolvedValue({
      ...userSettings,
      name: 'Updated Name',
      preferredCurrency: 'USD',
      appearanceTheme: 'light',
    });

    await expect(
      service.update('user-1', {
        name: ' Updated Name ',
        preferredCurrency: 'USD',
        appearanceTheme: 'light',
      }),
    ).resolves.toMatchObject({
      name: 'Updated Name',
      preferredCurrency: 'USD',
      appearanceTheme: 'light',
    });

    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'user-1' },
        data: {
          name: 'Updated Name',
          preferredCurrency: 'USD',
          appearanceTheme: 'light',
        },
      }),
    );
  });

  it('rejects empty settings updates', async () => {
    await expect(service.update('user-1', {})).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(prisma.user.update).not.toHaveBeenCalled();
  });
});
