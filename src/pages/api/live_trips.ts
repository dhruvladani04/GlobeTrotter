import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    const { is_live } = req.query;
    if (is_live === "false") {
      const trips = await prisma.trips.findMany({ where: { is_live: false } });
      return res.json(trips);
    }
    return res.status(400).json({ message: "Invalid query" });
  }

  if (req.method === "POST") {
    const { trip_id, profit_margin, final_cost, manager_contact, start_date, is_active, created_by } = req.body;

    if (!trip_id || profit_margin == null || !final_cost || !manager_contact || !start_date || !created_by) {
      return res.status(400).json({ message: "Missing required fields: trip_id, profit_margin, final_cost, manager_contact, start_date, created_by" });
    }

    try {
      // Create live trip
      const liveTrip = await prisma.live_trips.create({
        data: { 
          trip_id, 
          profit_margin, 
          final_cost, 
          manager_contact, 
          start_date: new Date(start_date), // Convert to Date object
          is_active, 
          created_by 
        },
      });

      // Update trips.is_live to true
      await prisma.trips.update({
        where: { id: trip_id },
        data: { is_live: true },
      });

      return res.status(201).json(liveTrip);
    } catch (error) {
      console.error("Error creating live trip:", error);
      return res.status(500).json({ message: "Error creating live trip", error: error.message });
    }
  }

  res.status(405).end();
}