import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "POST") {
    try {
      const {
        title,
        home_location,
        total_days,
        estimated_budget,
        travel_cost,
        base_cost,
        cities_sequence,
        hotels_sequence,
        activities_sequence,
        transport_sequence,
        is_live,
        created_by,
      } = req.body;

      const trip = await prisma.trips.create({
        data: {
          title,
          home_location,
          total_days,
          estimated_budget,
          travel_cost,
          base_cost,
          cities_sequence,
          hotels_sequence,
          activities_sequence,
          transport_sequence,
          is_live,
          created_by,
        },
      });
      return res.status(201).json(trip);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to create trip" });
    }
  }

  if (req.method === "GET") {
    try {
      const isLiveQuery = req.query.is_live;
      // Convert query param to boolean or undefined
      let isLive: boolean | undefined = undefined;
      if (isLiveQuery === "true") isLive = true;
      else if (isLiveQuery === "false") isLive = false;

      const trips = await prisma.trips.findMany({
        where: isLive === undefined ? {} : { is_live: isLive },
      });
      return res.status(200).json(trips);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to fetch trips" });
    }
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
