-- CreateTable
CREATE TABLE "CustomDesignRequest" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "savedDesignId" TEXT NOT NULL,
    "notes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CustomDesignRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CustomDesignRequest_userId_idx" ON "CustomDesignRequest"("userId");

-- CreateIndex
CREATE INDEX "CustomDesignRequest_savedDesignId_idx" ON "CustomDesignRequest"("savedDesignId");

-- AddForeignKey
ALTER TABLE "CustomDesignRequest" ADD CONSTRAINT "CustomDesignRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomDesignRequest" ADD CONSTRAINT "CustomDesignRequest_savedDesignId_fkey" FOREIGN KEY ("savedDesignId") REFERENCES "SavedDesign"("id") ON DELETE CASCADE ON UPDATE CASCADE;
