import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../lib/prisma";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

interface DecodedToken {
  userId: number;
  email: string;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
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

    const { live_trip_id, start_date } = req.body;

    if (!live_trip_id || !start_date) {
      return res.status(400).json({ message: "Live trip ID and start date are required" });
    }

    // Check if live trip exists and is active
    const liveTrip = await prisma.live_trips.findUnique({
      where: { id: live_trip_id }
    });

    if (!liveTrip) {
      return res.status(404).json({ message: "Live trip not found" });
    }

    if (!liveTrip.is_active) {
      return res.status(400).json({ message: "This trip is no longer active" });
    }

    // Check if user has already booked this trip
    const existingBooking = await prisma.user_trips.findFirst({
      where: {
        user_id: decoded.userId,
        live_trip_id: live_trip_id
      }
    });

    if (existingBooking) {
      return res.status(400).json({ message: "You have already booked this trip" });
    }

    // Get trip details for calculating end date
    const tripDetails = await prisma.trips.findUnique({
      where: { id: liveTrip.trip_id }
    });

    // Calculate end date (start date + total days)
    const startDate = new Date(start_date);
    const endDate = new Date(startDate);
    if (tripDetails?.total_days) {
      endDate.setDate(startDate.getDate() + tripDetails.total_days - 1);
    }

    // Create user trip booking
    const userTrip = await prisma.user_trips.create({
      data: {
        user_id: decoded.userId,
        live_trip_id: live_trip_id,
        start_date: startDate,
        end_date: endDate,
        status: "enrolled"
      }
    });

    return res.status(201).json({
      message: "Trip booked successfully",
      userTrip: userTrip
    });

  } catch (error) {
    console.error("Error booking trip:", error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: "Invalid token" });
    }
    return res.status(500).json({ message: "Error booking trip" });
  }
}