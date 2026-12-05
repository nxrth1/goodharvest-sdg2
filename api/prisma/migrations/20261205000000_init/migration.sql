CREATE TYPE "OfferStatus" AS ENUM ('ACTIVE', 'FULL', 'EXPIRED');

CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "FoodOffer" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "availableQuantity" INTEGER NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'portions',
    "pickupLocation" TEXT NOT NULL,
    "pickupWindow" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "status" "OfferStatus" NOT NULL DEFAULT 'ACTIVE',
    "donorId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FoodOffer_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "FoodClaim" (
    "id" SERIAL NOT NULL,
    "quantity" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "offerId" INTEGER NOT NULL,
    "claimantId" INTEGER NOT NULL,
    CONSTRAINT "FoodClaim_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "FoodOffer_status_expiresAt_idx" ON "FoodOffer"("status", "expiresAt");
CREATE INDEX "FoodOffer_donorId_idx" ON "FoodOffer"("donorId");
CREATE INDEX "FoodClaim_offerId_idx" ON "FoodClaim"("offerId");
CREATE INDEX "FoodClaim_claimantId_createdAt_idx" ON "FoodClaim"("claimantId", "createdAt");

ALTER TABLE "FoodOffer" ADD CONSTRAINT "FoodOffer_donorId_fkey"
    FOREIGN KEY ("donorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FoodClaim" ADD CONSTRAINT "FoodClaim_offerId_fkey"
    FOREIGN KEY ("offerId") REFERENCES "FoodOffer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FoodClaim" ADD CONSTRAINT "FoodClaim_claimantId_fkey"
    FOREIGN KEY ("claimantId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
