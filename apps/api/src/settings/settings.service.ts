import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateSettingsDto } from './dto/update-settings.dto.js';

const userSettingsSelect = {
  id: true,
  name: true,
  email: true,
  preferredCurrency: true,
  locale: true,
  appearanceTheme: true,
  createdAt: true,
} as const;

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async findForUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: userSettingsSelect,
    });

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async update(userId: string, dto: UpdateSettingsDto) {
    const data: {
      name?: string;
      preferredCurrency?: string;
      appearanceTheme?: string;
    } = {};

    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.preferredCurrency !== undefined) {
      data.preferredCurrency = dto.preferredCurrency;
    }
    if (dto.appearanceTheme !== undefined) {
      data.appearanceTheme = dto.appearanceTheme;
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('Provide at least one setting to update');
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!existingUser) throw new NotFoundException('User not found');

    return this.prisma.user.update({
      where: { id: userId },
      data,
      select: userSettingsSelect,
    });
  }
}
