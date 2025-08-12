// /pages/api/vote_trip.js - Vote for a custom trip
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      // Verify authentication
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        return res.status(401).json({ message: 'Authentication required' });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userId = decoded.userId;

      const { custom_trip_id } = req.body;

      if (!custom_trip_id) {
        return res.status(400).json({ message: 'Custom trip ID required' });
      }

      // Check if user has already voted
      const existingVote = await prisma.custom_trip_votes.findUnique({
        where: {
          user_id_custom_trip_id: {
            user_id: userId,
            custom_trip_id: parseInt(custom_trip_id)
          }
        }
      });

      let newVoteCount;

      if (existingVote) {
        // Remove vote (unlike)
        await prisma.custom_trip_votes.delete({
          where: {
            id: existingVote.id
          }
        });

        // Update vote count
        const updatedTrip = await prisma.custom_trips.update({
          where: { id: parseInt(custom_trip_id) },
          data: {
            vote_count: {
              decrement: 1
            }
          }
        });

        newVoteCount = updatedTrip.vote_count;
      } else {
        // Add vote (like)
        await prisma.custom_trip_votes.create({
          data: {
            user_id: userId,
            custom_trip_id: parseInt(custom_trip_id)
          }
        });

        // Update vote count
        const updatedTrip = await prisma.custom_trips.update({
          where: { id: parseInt(custom_trip_id) },
          data: {
            vote_count: {
              increment: 1
            }
          }
        });

        newVoteCount = updatedTrip.vote_count;
      }

      res.status(200).json({ 
        success: true, 
        new_vote_count: newVoteCount,
        voted: !existingVote 
      });
    } catch (error) {
      console.error('Error voting on trip:', error);
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({ message: 'Invalid token' });
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).json({ message: 'Method not allowed' });
  }
}