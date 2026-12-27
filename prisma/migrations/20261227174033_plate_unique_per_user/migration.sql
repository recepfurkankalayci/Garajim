/*
  Warnings:

  - A unique constraint covering the columns `[userID,license_plate]` on the table `Cars` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Cars_license_plate_key";

-- CreateIndex
CREATE UNIQUE INDEX "Cars_userID_license_plate_key" ON "Cars"("userID", "license_plate");
