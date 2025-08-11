import { UserBooking } from '../data/types';
import { dummyUserBookings, pastTrips } from '../data/bookings';
import { PackageDisplay } from '../data/types';

export interface BookingRequest {
  userId: number;
  packageId: number;
  startDate: string;
  endDate: string;
  travelers: number;
  specialRequests?: string;
}

export interface BookingResponse {
  success: boolean;
  booking?: UserBooking;
  message: string;
  bookingId?: string;
}

class BookingController {
  // Get user bookings
  getUserBookings(userId: number): UserBooking[] {
    // In real implementation, filter by userId
    return dummyUserBookings;
  }

  // Get user's past trips
  getUserPastTrips(userId: number) {
    // In real implementation, filter by userId
    return pastTrips;
  }

  // Create new booking
  async createBooking(bookingData: BookingRequest): Promise<BookingResponse> {
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Generate booking ID
      const bookingId = `HH${new Date().getFullYear()}${String(dummyUserBookings.length + 1).padStart(3, '0')}`;

      // Create new booking (in real implementation, save to database)
      const newBooking: UserBooking = {
        id: dummyUserBookings.length + 1,
        name: `Holiday Package Booking`,
        destination: `Booked Destination`,
        dates: `${bookingData.startDate} - ${bookingData.endDate}`,
        duration: `${Math.ceil((new Date(bookingData.endDate).getTime() - new Date(bookingData.startDate).getTime()) / (1000 * 60 * 60 * 24))}D`,
        price: 25999, // Would be calculated from package
        status: "Booked",
        image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=300&fit=crop",
        bookingId: bookingId
      };

      // Add to dummy bookings (in real implementation, save to database)
      dummyUserBookings.push(newBooking);

      return {
        success: true,
        booking: newBooking,
        message: 'Booking created successfully!',
        bookingId: bookingId
      };

    } catch (error) {
      return {
        success: false,
        message: 'Booking failed. Please try again.'
      };
    }
  }

  // Cancel booking
  async cancelBooking(bookingId: string): Promise<{ success: boolean; message: string }> {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const bookingIndex = dummyUserBookings.findIndex(b => b.bookingId === bookingId);
      
      if (bookingIndex === -1) {
        return {
          success: false,
          message: 'Booking not found'
        };
      }

      // Update booking status (in real implementation, update database)
      dummyUserBookings[bookingIndex].status = 'Cancelled';

      return {
        success: true,
        message: 'Booking cancelled successfully'
      };

    } catch (error) {
      return {
        success: false,
        message: 'Cancellation failed. Please try again.'
      };
    }
  }

  // Get booking details
  getBookingDetails(bookingId: string): UserBooking | null {
    return dummyUserBookings.find(b => b.bookingId === bookingId) || null;
  }

  // Get booking statistics for user
  getUserBookingStats(userId: number) {
    const userBookings = this.getUserBookings(userId);
    
    return {
      totalBookings: userBookings.length,
      completedTrips: userBookings.filter(b => b.status === 'Completed').length,
      upcomingTrips: userBookings.filter(b => ['Booked', 'Confirmed'].includes(b.status)).length,
      totalSpent: userBookings.reduce((total, booking) => total + booking.price, 0)
    };
  }
}

// Export singleton instance
export const bookingController = new BookingController();