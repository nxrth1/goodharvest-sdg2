import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OfferStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { CreateOfferDto } from './dto/create-offer.dto';

@Injectable()
export class OffersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(search?: string, category?: string) {
    const where: Prisma.FoodOfferWhereInput = {
      status: OfferStatus.ACTIVE,
      availableQuantity: { gt: 0 },
      expiresAt: { gt: new Date() },
      ...(category ? { category } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
              { pickupLocation: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    return this.prisma.foodOffer.findMany({
      where,
      include: { donor: { select: { displayName: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  create(userId: number, dto: CreateOfferDto) {
    const expiresAt = new Date(dto.expiresAt);
    if (expiresAt <= new Date()) {
      throw new BadRequestException('Expiry time must be in the future');
    }

    return this.prisma.foodOffer.create({
      data: {
        ...dto,
        availableQuantity: dto.quantity,
        unit: dto.unit?.trim() || 'portions',
        expiresAt,
        donorId: userId,
      },
      include: { donor: { select: { displayName: true } } },
    });
  }

  findMine(userId: number) {
    return this.prisma.foodOffer.findMany({
      where: { donorId: userId },
      include: { _count: { select: { claims: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  findMyClaims(userId: number) {
    return this.prisma.foodClaim.findMany({
      where: { claimantId: userId },
      include: {
        offer: { include: { donor: { select: { displayName: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async impact() {
    const [claims, communityMembers, activeOffers] = await Promise.all([
      this.prisma.foodClaim.aggregate({ _sum: { quantity: true } }),
      this.prisma.user.count(),
      this.prisma.foodOffer.count({
        where: {
          status: OfferStatus.ACTIVE,
          availableQuantity: { gt: 0 },
          expiresAt: { gt: new Date() },
        },
      }),
    ]);

    return {
      portionsShared: claims._sum.quantity ?? 0,
      communityMembers,
      activeOffers,
    };
  }

  claim(userId: number, offerId: number, dto: CreateClaimDto) {
    return this.prisma.$transaction(
      async (transaction) => {
        const result = await transaction.foodOffer.updateMany({
          where: {
            id: offerId,
            status: OfferStatus.ACTIVE,
            expiresAt: { gt: new Date() },
            availableQuantity: { gte: dto.quantity },
            donorId: { not: userId },
          },
          data: { availableQuantity: { decrement: dto.quantity } },
        });
        if (!result.count) {
          const offer = await transaction.foodOffer.findUnique({
            where: { id: offerId },
            select: { id: true },
          });
          if (!offer) throw new NotFoundException('Food offer not found');
          throw new ConflictException(
            'This food is no longer available in that quantity',
          );
        }

        const updatedOffer = await transaction.foodOffer.findUniqueOrThrow({
          where: { id: offerId },
          select: { availableQuantity: true },
        });
        if (updatedOffer.availableQuantity === 0) {
          await transaction.foodOffer.update({
            where: { id: offerId },
            data: { status: OfferStatus.FULL },
          });
        }
        return transaction.foodClaim.create({
          data: { offerId, claimantId: userId, quantity: dto.quantity },
          include: { offer: true },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }
}
