// /pages/api/custom_trips.js - Create and get custom trips
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      // Get all custom trips for community section
      const customTrips = await prisma.custom_trips.findMany({
        include: {
          creator: {
            select: {
              id: true,
              name: true
            }
          },
          _count: {
            select: {
              votes: true
            }
          }
        },
        orderBy: [
          { vote_count: 'desc' },
          { created_at: 'desc' }
        ]
      });

      // Format response with creator name and vote count
      const formattedTrips = customTrips.map(trip => ({
        ...trip,
        creator_name: trip.creator.name,
        vote_count: trip._count.votes
      }));

      res.status(200).json(formattedTrips);
    } catch (error) {
      console.error('Error fetching custom trips:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  } else if (req.method === 'POST') {
    try {
      // Verify authentication
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        return res.status(401).json({ message: 'Authentication required' });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userId = decoded.userId;

      const {
        title,
        home_location,
        total_days,
        estimated_budget,
        description,
        cities_sequence,
        hotels_sequence,
        activities_sequence,
        transport_sequence
      } = req.body;

      // Validate required fields
      if (!title || !home_location || !total_days) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      // Create custom trip
      const customTrip = await prisma.custom_trips.create({
        data: {
          title,
          home_location,
          total_days: parseInt(total_days),
          estimated_budget: estimated_budget ? parseFloat(estimated_budget) : null,
          description,
          cities_sequence,
          hotels_sequence,
          activities_sequence,
          transport_sequence,
          created_by: userId
        }
      });

      res.status(201).json(customTrip);
    } catch (error) {
      console.error('Error creating custom trip:', error);
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({ message: 'Invalid token' });
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).json({ message: 'Method not allowed' });
  }
}





