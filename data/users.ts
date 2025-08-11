import { User } from './types';

export const dummyUsers: User[] = [
  {
    id: 1,
    name: 'Demo User',
    email: 'demo@holidayhub.com',
    phone_number: '+91 98765 43210',
    location: 'Mumbai, India',
    created_at: '2023-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z'
  },
  {
    id: 2,
    name: 'John Smith',
    email: 'john.smith@example.com',
    phone_number: '+91 98765 43211',
    location: 'Delhi, India',
    created_at: '2023-02-20T10:00:00Z',
    updated_at: '2024-02-20T10:00:00Z'
  },
  {
    id: 3,
    name: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    phone_number: '+91 98765 43212',
    location: 'Bangalore, India',
    created_at: '2023-03-10T10:00:00Z',
    updated_at: '2024-03-10T10:00:00Z'
  }
];

export const getCurrentUser = (): User => dummyUsers[0];