import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../lib/prisma";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

interface DecodedToken {
  userId: number;
  email: string;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    // Extract and verify JWT token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as DecodedToken;

    // Get user's booked trips
    const userTrips = await prisma.user_trips.findMany({
      where: {
        user_id: decoded.userId
      },
      orderBy: {
        enrollment_date: 'desc'
      }
    });

    // Fetch live trip and trip details for each user trip
    const userTripsWithDetails = await Promise.all(
      userTrips.map(async (userTrip) => {
        const liveTrip = await prisma.live_trips.findUnique({
          where: { id: userTrip.live_trip_id }
        });
        
        let tripDetails = null;
        if (liveTrip) {
          tripDetails = await prisma.trips.findUnique({
            where: { id: liveTrip.trip_id }
          });
        }
        
        return {
          ...userTrip,
          live_trip: {
            ...liveTrip,
            trip: tripDetails
          }
        };
      })
    );

    return res.status(200).json(userTripsWithDetails);

  } catch (error) {
    console.error("Error fetching user trips:", error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: "Invalid token" });
    }
    return res.status(500).json({ message: "Error fetching user trips" });
  }
}