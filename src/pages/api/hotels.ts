import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "POST") {
    const { name, city_id, meals_included, rooms_available, cost_per_night, description } = req.body;
    const hotel = await prisma.hotels.create({
      data: { name, city_id, meals_included, rooms_available, cost_per_night, description },
    });
    return res.status(200).json(hotel);
  } else if (req.method === "GET") {
    const hotels = await prisma.hotels.findMany();
    return res.status(200).json(hotels);
  }
  res.status(405).end();
}
