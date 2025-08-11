import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "POST") {
    const { name, country, description, image_url } = req.body;
    const city = await prisma.cities.create({
      data: { name, country, description, image_url },
    });
    return res.status(200).json(city);
  } else if (req.method === "GET") {
    const cities = await prisma.cities.findMany();
    return res.status(200).json(cities);
  }
  res.status(405).end();
}
