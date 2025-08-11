import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    // Get all active live trips with their associated trip details
    const liveTrips = await prisma.live_trips.findMany({
      where: {
        is_active: true
      },
      include: {
        // Since there's no direct relation, we'll need to fetch trip details separately
      },
      orderBy: {
        start_date: 'asc'
      }
    });

    // Fetch trip details for each live trip
    const liveTripsWithDetails = await Promise.all(
      liveTrips.map(async (liveTrip) => {
        const tripDetails = await prisma.trips.findUnique({
          where: { id: liveTrip.trip_id }
        });
        
        return {
          ...liveTrip,
          trip: tripDetails
        };
      })
    );

    return res.status(200).json(liveTripsWithDetails);

  } catch (error) {
    console.error("Error fetching live trips:", error);
    return res.status(500).json({ message: "Error fetching live trips" });
  }
}