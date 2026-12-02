-- CreateTable
CREATE TABLE "ArticleLike" (
    "id" UUID NOT NULL,
    "articleId" UUID NOT NULL,
    "visitorId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ArticleLike_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JournalLike" (
    "id" UUID NOT NULL,
    "journalId" UUID NOT NULL,
    "visitorId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JournalLike_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ArticleLike_visitorId_idx" ON "ArticleLike"("visitorId");

-- CreateIndex
CREATE UNIQUE INDEX "ArticleLike_articleId_visitorId_key" ON "ArticleLike"("articleId", "visitorId");

-- CreateIndex
CREATE INDEX "JournalLike_visitorId_idx" ON "JournalLike"("visitorId");

-- CreateIndex
CREATE UNIQUE INDEX "JournalLike_journalId_visitorId_key" ON "JournalLike"("journalId", "visitorId");

-- AddForeignKey
ALTER TABLE "ArticleLike" ADD CONSTRAINT "ArticleLike_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JournalLike" ADD CONSTRAINT "JournalLike_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES "JournalEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
