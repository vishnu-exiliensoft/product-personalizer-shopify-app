-- CreateEnum
CREATE TYPE "ShopInstallationStatus" AS ENUM ('INSTALLED', 'UNINSTALLED');

-- CreateEnum
CREATE TYPE "ProductViewType" AS ENUM ('FRONT', 'BACK', 'LEFT_SLEEVE', 'RIGHT_SLEEVE', 'CUSTOM');

-- CreateEnum
CREATE TYPE "DesignStatus" AS ENUM ('DRAFT', 'SAVED', 'ORDERED', 'ABANDONED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "RenderingStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "DesignAssetType" AS ENUM ('ORIGINAL_UPLOAD', 'THUMBNAIL', 'PREVIEW', 'PRINT_READY', 'EDITABLE_JSON');

-- CreateEnum
CREATE TYPE "ScanStatus" AS ENUM ('PENDING', 'CLEAN', 'REJECTED', 'FAILED');

-- CreateEnum
CREATE TYPE "OutputType" AS ENUM ('PREVIEW', 'PRINT_READY', 'THUMBNAIL', 'PRODUCTION_PDF', 'EDITABLE_JSON');

-- CreateEnum
CREATE TYPE "CustomizedOrderStatus" AS ENUM ('OPEN', 'IN_PRODUCTION', 'FULFILLED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ProductionStatus" AS ENUM ('WAITING', 'READY', 'DOWNLOADED', 'FAILED');

-- CreateEnum
CREATE TYPE "ApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "WebhookEventStatus" AS ENUM ('PENDING', 'PROCESSED', 'FAILED', 'IGNORED');

-- CreateEnum
CREATE TYPE "UsageRecordType" AS ENUM ('DESIGN_SAVED', 'STORAGE_BYTES', 'RENDER', 'ENABLED_PRODUCT');

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "isOnline" BOOLEAN NOT NULL DEFAULT false,
    "scope" TEXT,
    "expires" TIMESTAMP(3),
    "accessToken" TEXT NOT NULL,
    "userId" BIGINT,
    "firstName" TEXT,
    "lastName" TEXT,
    "email" TEXT,
    "accountOwner" BOOLEAN NOT NULL DEFAULT false,
    "locale" TEXT,
    "collaborator" BOOLEAN DEFAULT false,
    "emailVerified" BOOLEAN DEFAULT false,
    "refreshToken" TEXT,
    "refreshTokenExpires" TIMESTAMP(3),

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Shop" (
    "id" TEXT NOT NULL,
    "shopDomain" TEXT NOT NULL,
    "installationStatus" "ShopInstallationStatus" NOT NULL DEFAULT 'INSTALLED',
    "plan" TEXT NOT NULL DEFAULT 'development',
    "settings" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "uninstalledAt" TIMESTAMP(3),

    CONSTRAINT "Shop_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductConfiguration" (
    "id" TEXT NOT NULL,
    "shopId" TEXT NOT NULL,
    "shopifyProductGid" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "requiredCustomization" BOOLEAN NOT NULL DEFAULT false,
    "pricingConfiguration" JSONB NOT NULL DEFAULT '{}',
    "uploadRules" JSONB NOT NULL DEFAULT '{}',
    "featureFlags" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "ProductConfiguration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductView" (
    "id" TEXT NOT NULL,
    "productConfigurationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "ProductViewType" NOT NULL DEFAULT 'FRONT',
    "mockupUrl" TEXT,
    "overlayUrl" TEXT,
    "maskUrl" TEXT,
    "displacementMapUrl" TEXT,
    "width" INTEGER,
    "height" INTEGER,
    "printWidth" DECIMAL(10,3),
    "printHeight" DECIMAL(10,3),
    "printUnit" TEXT NOT NULL DEFAULT 'in',
    "outputWidth" INTEGER,
    "outputHeight" INTEGER,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductView_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrintArea" (
    "id" TEXT NOT NULL,
    "productViewId" TEXT NOT NULL,
    "x" DECIMAL(8,6) NOT NULL,
    "y" DECIMAL(8,6) NOT NULL,
    "width" DECIMAL(8,6) NOT NULL,
    "height" DECIMAL(8,6) NOT NULL,
    "rotation" DECIMAL(8,3) NOT NULL DEFAULT 0,
    "polygon" JSONB,
    "safeArea" JSONB,
    "bleedArea" JSONB,
    "perspectivePoints" JSONB,
    "outputWidth" INTEGER,
    "outputHeight" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PrintArea_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Design" (
    "id" TEXT NOT NULL,
    "publicDesignId" TEXT NOT NULL,
    "shopId" TEXT NOT NULL,
    "productConfigurationId" TEXT,
    "shopifyProductGid" TEXT NOT NULL,
    "shopifyVariantGid" TEXT,
    "guestTokenHash" TEXT,
    "customerReference" TEXT,
    "status" "DesignStatus" NOT NULL DEFAULT 'DRAFT',
    "currentVersion" INTEGER NOT NULL DEFAULT 0,
    "previewUrl" TEXT,
    "thumbnailUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3),
    "orderedAt" TIMESTAMP(3),

    CONSTRAINT "Design_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DesignVersion" (
    "id" TEXT NOT NULL,
    "designId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "schemaVersion" INTEGER NOT NULL DEFAULT 1,
    "designJson" JSONB NOT NULL,
    "renderingStatus" "RenderingStatus" NOT NULL DEFAULT 'PENDING',
    "warnings" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DesignVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DesignAsset" (
    "id" TEXT NOT NULL,
    "designId" TEXT NOT NULL,
    "designVersionId" TEXT,
    "type" "DesignAssetType" NOT NULL,
    "storageKey" TEXT NOT NULL,
    "originalFilename" TEXT,
    "mimeType" TEXT NOT NULL,
    "size" BIGINT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "checksum" TEXT,
    "scanStatus" "ScanStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DesignAsset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DesignOutput" (
    "id" TEXT NOT NULL,
    "designVersionId" TEXT NOT NULL,
    "viewId" TEXT,
    "outputType" "OutputType" NOT NULL,
    "storageKey" TEXT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "renderVersion" TEXT NOT NULL,
    "status" "RenderingStatus" NOT NULL DEFAULT 'PENDING',
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DesignOutput_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomizedOrder" (
    "id" TEXT NOT NULL,
    "shopId" TEXT NOT NULL,
    "shopifyOrderGid" TEXT NOT NULL,
    "orderName" TEXT,
    "status" "CustomizedOrderStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CustomizedOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomizedOrderLine" (
    "id" TEXT NOT NULL,
    "customizedOrderId" TEXT NOT NULL,
    "shopifyLineItemGid" TEXT NOT NULL,
    "designId" TEXT,
    "designVersionId" TEXT,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "productionStatus" "ProductionStatus" NOT NULL DEFAULT 'WAITING',
    "approvalStatus" "ApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "merchantNotes" TEXT,

    CONSTRAINT "CustomizedOrderLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebhookEvent" (
    "id" TEXT NOT NULL,
    "shopId" TEXT,
    "shopDomain" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "webhookId" TEXT,
    "payloadHash" TEXT NOT NULL,
    "status" "WebhookEventStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebhookEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UsageRecord" (
    "id" TEXT NOT NULL,
    "shopId" TEXT NOT NULL,
    "type" "UsageRecordType" NOT NULL,
    "quantity" BIGINT NOT NULL,
    "billingPeriod" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UsageRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Session_shop_idx" ON "Session"("shop");

-- CreateIndex
CREATE UNIQUE INDEX "Shop_shopDomain_key" ON "Shop"("shopDomain");

-- CreateIndex
CREATE INDEX "Shop_installationStatus_idx" ON "Shop"("installationStatus");

-- CreateIndex
CREATE INDEX "ProductConfiguration_shopId_enabled_idx" ON "ProductConfiguration"("shopId", "enabled");

-- CreateIndex
CREATE UNIQUE INDEX "ProductConfiguration_shopId_shopifyProductGid_key" ON "ProductConfiguration"("shopId", "shopifyProductGid");

-- CreateIndex
CREATE INDEX "ProductView_productConfigurationId_sortOrder_idx" ON "ProductView"("productConfigurationId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "PrintArea_productViewId_key" ON "PrintArea"("productViewId");

-- CreateIndex
CREATE UNIQUE INDEX "Design_publicDesignId_key" ON "Design"("publicDesignId");

-- CreateIndex
CREATE INDEX "Design_shopId_status_idx" ON "Design"("shopId", "status");

-- CreateIndex
CREATE INDEX "Design_shopId_shopifyProductGid_idx" ON "Design"("shopId", "shopifyProductGid");

-- CreateIndex
CREATE INDEX "Design_guestTokenHash_idx" ON "Design"("guestTokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "DesignVersion_designId_version_key" ON "DesignVersion"("designId", "version");

-- CreateIndex
CREATE INDEX "DesignAsset_designId_type_idx" ON "DesignAsset"("designId", "type");

-- CreateIndex
CREATE INDEX "DesignAsset_storageKey_idx" ON "DesignAsset"("storageKey");

-- CreateIndex
CREATE INDEX "DesignOutput_designVersionId_outputType_idx" ON "DesignOutput"("designVersionId", "outputType");

-- CreateIndex
CREATE INDEX "CustomizedOrder_shopId_status_idx" ON "CustomizedOrder"("shopId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "CustomizedOrder_shopId_shopifyOrderGid_key" ON "CustomizedOrder"("shopId", "shopifyOrderGid");

-- CreateIndex
CREATE INDEX "CustomizedOrderLine_customizedOrderId_idx" ON "CustomizedOrderLine"("customizedOrderId");

-- CreateIndex
CREATE INDEX "CustomizedOrderLine_designId_idx" ON "CustomizedOrderLine"("designId");

-- CreateIndex
CREATE INDEX "WebhookEvent_shopId_topic_idx" ON "WebhookEvent"("shopId", "topic");

-- CreateIndex
CREATE INDEX "WebhookEvent_status_idx" ON "WebhookEvent"("status");

-- CreateIndex
CREATE UNIQUE INDEX "WebhookEvent_shopDomain_topic_payloadHash_key" ON "WebhookEvent"("shopDomain", "topic", "payloadHash");

-- CreateIndex
CREATE INDEX "UsageRecord_shopId_type_createdAt_idx" ON "UsageRecord"("shopId", "type", "createdAt");

-- AddForeignKey
ALTER TABLE "ProductConfiguration" ADD CONSTRAINT "ProductConfiguration_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductView" ADD CONSTRAINT "ProductView_productConfigurationId_fkey" FOREIGN KEY ("productConfigurationId") REFERENCES "ProductConfiguration"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrintArea" ADD CONSTRAINT "PrintArea_productViewId_fkey" FOREIGN KEY ("productViewId") REFERENCES "ProductView"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Design" ADD CONSTRAINT "Design_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Design" ADD CONSTRAINT "Design_productConfigurationId_fkey" FOREIGN KEY ("productConfigurationId") REFERENCES "ProductConfiguration"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignVersion" ADD CONSTRAINT "DesignVersion_designId_fkey" FOREIGN KEY ("designId") REFERENCES "Design"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignAsset" ADD CONSTRAINT "DesignAsset_designId_fkey" FOREIGN KEY ("designId") REFERENCES "Design"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignAsset" ADD CONSTRAINT "DesignAsset_designVersionId_fkey" FOREIGN KEY ("designVersionId") REFERENCES "DesignVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignOutput" ADD CONSTRAINT "DesignOutput_designVersionId_fkey" FOREIGN KEY ("designVersionId") REFERENCES "DesignVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignOutput" ADD CONSTRAINT "DesignOutput_viewId_fkey" FOREIGN KEY ("viewId") REFERENCES "ProductView"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomizedOrder" ADD CONSTRAINT "CustomizedOrder_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomizedOrderLine" ADD CONSTRAINT "CustomizedOrderLine_customizedOrderId_fkey" FOREIGN KEY ("customizedOrderId") REFERENCES "CustomizedOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomizedOrderLine" ADD CONSTRAINT "CustomizedOrderLine_designId_fkey" FOREIGN KEY ("designId") REFERENCES "Design"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomizedOrderLine" ADD CONSTRAINT "CustomizedOrderLine_designVersionId_fkey" FOREIGN KEY ("designVersionId") REFERENCES "DesignVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebhookEvent" ADD CONSTRAINT "WebhookEvent_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsageRecord" ADD CONSTRAINT "UsageRecord_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop"("id") ON DELETE CASCADE ON UPDATE CASCADE;
