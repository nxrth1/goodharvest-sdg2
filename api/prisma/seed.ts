import { randomBytes } from 'crypto';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const offers = [
  {
    title: 'Market-day vegetable boxes',
    description:
      'A mix of seasonal vegetables from today’s market. Great for soups, stews, or a big salad.',
    category: 'Produce',
    quantity: 6,
    pickupLocation: 'Green Basket Market, Westlands',
    pickupWindow: 'Today, 4:00–6:00 PM',
    hoursUntilExpiry: 8,
  },
  {
    title: 'Fresh sourdough loaves',
    description:
      'Our extra loaves from the morning bake. Baked today and ready to share with your household.',
    category: 'Bakery',
    quantity: 4,
    pickupLocation: 'Little Grain Bakery, Kilimani',
    pickupWindow: 'Today, 3:00–5:00 PM',
    hoursUntilExpiry: 7,
  },
  {
    title: 'Prepared lunch bowls',
    description:
      'Vegetarian rice and lentil bowls, safely chilled after lunch service. Please bring a reusable container.',
    category: 'Prepared meals',
    quantity: 5,
    pickupLocation: 'Common Ground Cafe, Lavington',
    pickupWindow: 'Today, 5:00–6:30 PM',
    hoursUntilExpiry: 5,
  },
  {
    title: 'Ripe bananas & avocados',
    description:
      'A small crate of ripe fruit ready to eat today, blend into smoothies, or share with a neighbour.',
    category: 'Produce',
    quantity: 3,
    pickupLocation: 'Sunrise Grocers, Parklands',
    pickupWindow: 'Today, 2:00–4:00 PM',
    hoursUntilExpiry: 6,
  },
];

async function main() {
  const donor = await prisma.user.upsert({
    where: { email: 'community@goodharvest.local' },
    update: { displayName: 'GoodHarvest community' },
    create: {
      email: 'community@goodharvest.local',
      password: await bcrypt.hash(randomBytes(32).toString('hex'), 12),
      displayName: 'GoodHarvest community',
    },
  });

  await prisma.foodOffer.deleteMany({
    where: {
      donorId: donor.id,
      title: { in: offers.map((offer) => offer.title) },
    },
  });
  for (const { hoursUntilExpiry, ...offer } of offers) {
    await prisma.foodOffer.create({
      data: {
        ...offer,
        availableQuantity: offer.quantity,
        expiresAt: new Date(Date.now() + hoursUntilExpiry * 60 * 60 * 1000),
        status: 'ACTIVE',
        donorId: donor.id,
      },
    });
  }
  console.log('Seed completed: sample food shares are ready.');
}

main()
  .catch((error: unknown) => {
    console.error('Failed to seed GoodHarvest sample offers:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
