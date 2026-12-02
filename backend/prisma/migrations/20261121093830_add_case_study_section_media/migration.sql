-- CreateTable
CREATE TABLE "CaseStudySectionMedia" (
    "sectionId" UUID NOT NULL,
    "mediaId" UUID NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "CaseStudySectionMedia_pkey" PRIMARY KEY ("sectionId","mediaId")
);

-- CreateIndex
CREATE INDEX "CaseStudySectionMedia_mediaId_idx" ON "CaseStudySectionMedia"("mediaId");

-- CreateIndex
CREATE UNIQUE INDEX "CaseStudySectionMedia_sectionId_position_key" ON "CaseStudySectionMedia"("sectionId", "position");

-- AddForeignKey
ALTER TABLE "CaseStudySectionMedia" ADD CONSTRAINT "CaseStudySectionMedia_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "CaseStudySection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseStudySectionMedia" ADD CONSTRAINT "CaseStudySectionMedia_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE CASCADE ON UPDATE CASCADE;
