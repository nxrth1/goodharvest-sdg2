import { ConflictException, NotFoundException } from '@nestjs/common';
import { OfferStatus } from '@prisma/client';
import { OffersService } from './offers.service';

describe('OffersService.claim', () => {
  const transaction = {
    foodOffer: {
      updateMany: jest.fn(),
      findUnique: jest.fn(),
      findUniqueOrThrow: jest.fn(),
      update: jest.fn(),
    },
    foodClaim: { create: jest.fn() },
  };
  const prisma = {
    $transaction: jest.fn((callback: (tx: typeof transaction) => unknown) =>
      callback(transaction),
    ),
  };
  const service = new OffersService(prisma as never);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('reserves quantity atomically and marks a fully claimed offer full', async () => {
    transaction.foodOffer.updateMany.mockResolvedValue({ count: 1 });
    transaction.foodOffer.findUniqueOrThrow.mockResolvedValue({
      availableQuantity: 0,
    });
    transaction.foodClaim.create.mockResolvedValue({ id: 8 });

    await expect(
      service.claim(4, 12, { quantity: 2 }),
    ).resolves.toEqual({ id: 8 });

    expect(transaction.foodOffer.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          id: 12,
          status: OfferStatus.ACTIVE,
          availableQuantity: { gte: 2 },
        }),
        data: { availableQuantity: { decrement: 2 } },
      }),
    );
    expect(transaction.foodOffer.update).toHaveBeenCalledWith({
      where: { id: 12 },
      data: { status: OfferStatus.FULL },
    });
    expect(transaction.foodClaim.create).toHaveBeenCalled();
  });

  it('rejects a claim when the offer exists but has no matching stock', async () => {
    transaction.foodOffer.updateMany.mockResolvedValue({ count: 0 });
    transaction.foodOffer.findUnique.mockResolvedValue({ id: 12 });

    await expect(service.claim(4, 12, { quantity: 1 })).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(transaction.foodClaim.create).not.toHaveBeenCalled();
  });

  it('returns not found when claiming an unknown offer', async () => {
    transaction.foodOffer.updateMany.mockResolvedValue({ count: 0 });
    transaction.foodOffer.findUnique.mockResolvedValue(null);

    await expect(service.claim(4, 999, { quantity: 1 })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
