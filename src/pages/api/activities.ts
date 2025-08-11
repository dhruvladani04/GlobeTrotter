import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "POST") {
    const { name, city_id, cost, duration_hours, category, description } = req.body;
    const activity = await prisma.activities.create({
      data: { name, city_id, cost, duration_hours, category, description },
    });
    return res.status(200).json(activity);
  } else if (req.method === "GET") {
    const activities = await prisma.activities.findMany();
    return res.status(200).json(activities);
  }
  res.status(405).end();
}
