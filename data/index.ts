// Export all data types
export * from './types';

// Export dummy data
export { dummyUsers, getCurrentUser } from './users';
export { dummyCities } from './cities';
export { dummyPackages, trendingDestinations } from './packages';
export { dummyUserBookings, pastTrips } from './bookings';

// Export controllers
export { authController } from '../controllers/authController';
export { packageController } from '../controllers/packageController';
export { bookingController } from '../controllers/bookingController';