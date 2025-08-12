-- CreateTable
CREATE TABLE "public"."custom_trips" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "home_location" TEXT NOT NULL,
    "total_days" INTEGER NOT NULL,
    "estimated_budget" DOUBLE PRECISION,
    "description" TEXT,
    "cities_sequence" TEXT,
    "hotels_sequence" TEXT,
    "activities_sequence" TEXT,
    "transport_sequence" TEXT,
    "created_by" INTEGER NOT NULL,
    "vote_count" INTEGER NOT NULL DEFAULT 0,
    "is_approved" BOOLEAN NOT NULL DEFAULT false,
    "approved_by" INTEGER,
    "approved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "custom_trips_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."custom_trip_votes" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "custom_trip_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "custom_trip_votes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "custom_trips_vote_count_idx" ON "public"."custom_trips"("vote_count");

-- CreateIndex
CREATE INDEX "custom_trips_created_by_idx" ON "public"."custom_trips"("created_by");

-- CreateIndex
CREATE INDEX "custom_trips_is_approved_idx" ON "public"."custom_trips"("is_approved");

-- CreateIndex
CREATE INDEX "custom_trip_votes_custom_trip_id_idx" ON "public"."custom_trip_votes"("custom_trip_id");

-- CreateIndex
CREATE INDEX "custom_trip_votes_user_id_idx" ON "public"."custom_trip_votes"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "custom_trip_votes_user_id_custom_trip_id_key" ON "public"."custom_trip_votes"("user_id", "custom_trip_id");

-- AddForeignKey
ALTER TABLE "public"."custom_trips" ADD CONSTRAINT "custom_trips_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."custom_trips" ADD CONSTRAINT "custom_trips_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "public"."admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."custom_trip_votes" ADD CONSTRAINT "custom_trip_votes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."custom_trip_votes" ADD CONSTRAINT "custom_trip_votes_custom_trip_id_fkey" FOREIGN KEY ("custom_trip_id") REFERENCES "public"."custom_trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;
