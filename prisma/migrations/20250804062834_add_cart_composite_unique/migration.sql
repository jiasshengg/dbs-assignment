/*
  Warnings:

  - A unique constraint covering the columns `[userid,productid]` on the table `cart` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "cart_userid_productid_key" ON "cart"("userid", "productid");
