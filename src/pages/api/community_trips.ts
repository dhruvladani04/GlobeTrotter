// /pages/api/community_trips.js - Get community trips with vote counts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const customTrips = await prisma.custom_trips.findMany({
        where: {
          is_approved: false // Only show non-approved trips in community
        },
        include: {
          creator: {
            select: {
              id: true,
              name: true
            }
          },
          votes: true
        },
        orderBy: [
          { vote_count: 'desc' },
          { created_at: 'desc' }
        ]
      });

      // Format response
      const formattedTrips = customTrips.map(trip => ({
        id: trip.id,
        title: trip.title,
        home_location: trip.home_location,
        total_days: trip.total_days,
        estimated_budget: trip.estimated_budget,
        description: trip.description,
        creator_name: trip.creator.name,
        vote_count: trip.votes.length,
        created_at: trip.created_at,
        updated_at: trip.updated_at
      }));

      res.status(200).json(formattedTrips);
    } catch (error) {
      console.error('Error fetching community trips:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  } else {
    res.setHeader('Allow', ['GET']);
    res.status(405).json({ message: 'Method not allowed' });
  }
}