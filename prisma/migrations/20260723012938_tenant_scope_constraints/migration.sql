-- DropIndex
DROP INDEX "Booking_carId_status_idx";

-- DropIndex
DROP INDEX "Car_slug_key";

-- DropIndex
DROP INDEX "Conversation_phone_key";

-- AlterTable
ALTER TABLE "Booking" ALTER COLUMN "agencyId" SET NOT NULL;

-- AlterTable
ALTER TABLE "Car" ALTER COLUMN "agencyId" SET NOT NULL;

-- AlterTable
ALTER TABLE "Conversation" ALTER COLUMN "agencyId" SET NOT NULL;

-- AlterTable
ALTER TABLE "Lead" ALTER COLUMN "agencyId" SET NOT NULL;

-- CreateIndex
CREATE INDEX "Booking_agencyId_carId_status_idx" ON "Booking"("agencyId", "carId", "status");

-- CreateIndex
CREATE INDEX "Booking_agencyId_status_idx" ON "Booking"("agencyId", "status");

-- CreateIndex
CREATE INDEX "Car_agencyId_available_idx" ON "Car"("agencyId", "available");

-- CreateIndex
CREATE UNIQUE INDEX "Car_agencyId_slug_key" ON "Car"("agencyId", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "Conversation_agencyId_phone_key" ON "Conversation"("agencyId", "phone");

