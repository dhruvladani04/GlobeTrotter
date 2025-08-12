// /pages/api/update-profile.js
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const { name, email, phone_number, location } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    // Check if email is already taken by another user
    const existingUser = await prisma.users.findFirst({
      where: {
        email: email.toLowerCase(),
        id: { not: userId }
      }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'Email is already taken by another user' });
    }

    // Phone number validation (optional)
    if (phone_number && !/^\+?[\d\s-()]+$/.test(phone_number)) {
      return res.status(400).json({ message: 'Invalid phone number format' });
    }

    // Update user profile
    const updatedUser = await prisma.users.update({
      where: { id: userId },
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        phone_number: phone_number ? phone_number.trim() : null,
        location: location ? location.trim() : null,
        updated_at: new Date()
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone_number: true,
        location: true,
        created_at: true,
        updated_at: true
      }
    });

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error('Update profile error:', error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    res.status(500).json({ message: 'Internal server error' });
  } finally {
    await prisma.$disconnect();
  }
}

