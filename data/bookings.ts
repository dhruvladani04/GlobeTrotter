import { UserBooking } from './types';

export const dummyUserBookings: UserBooking[] = [
  {
    id: 1,
    name: "Dubai Delights Package",
    destination: "Dubai, UAE",
    dates: "Mar 15-18, 2024",
    duration: "4D/3N",
    price: 25999,
    status: "Booked",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400&h=300&fit=crop",
    bookingId: "HH2024001"
  },
  {
    id: 2,
    name: "Tropical Maldives",
    destination: "Maldives",
    dates: "May 10-14, 2024",
    duration: "5D/4N",
    price: 45999,
    status: "Confirmed",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
    bookingId: "HH2024002"
  },
  {
    id: 3,
    name: "Bali Bliss Package",
    destination: "Ubud & Seminyak",
    dates: "Jul 1-5, 2024",
    duration: "5D/4N",
    price: 22999,
    status: "Pending",
    image: "https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=400&h=300&fit=crop",
    bookingId: "HH2024003"
  },
  {
    id: 4,
    name: "Thailand Explorer",
    destination: "Bangkok & Phuket",
    dates: "Dec 15-20, 2023",
    duration: "6D/5N",
    price: 18999,
    status: "Completed",
    image: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=400&h=300&fit=crop",
    bookingId: "HH2023004"
  }
];

export const pastTrips = [
  {
    id: 1,
    name: "Goa Beach Paradise",
    destination: "Goa, India",
    dates: "Dec 15-22, 2023",
    duration: "7 Days, 6 Nights",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400&h=300&fit=crop",
    status: "Completed",
    rating: 4.5
  },
  {
    id: 2,
    name: "Kerala Backwaters",
    destination: "Kerala, India",
    dates: "Oct 10-16, 2023",
    duration: "6 Days, 5 Nights",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=400&h=300&fit=crop",
    status: "Completed",
    rating: 4.8
  }
];