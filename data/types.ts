// TypeScript interfaces matching the database schema

export interface User {
  id: number;
  name: string;
  email: string;
  phone_number?: string;
  location?: string;
  created_at: string;
  updated_at: string;
}

export interface Admin {
  id: number;
  username: string;
  created_at: string;
  updated_at: string;
}

export interface City {
  id: number;
  name: string;
  country: string;
  description?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Hotel {
  id: number;
  name: string;
  city_id: number;
  meals_included: boolean;
  rooms_available: number;
  cost_per_night: number;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Activity {
  id: number;
  name: string;
  city_id: number;
  cost: number;
  duration_hours: number;
  category: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Trip {
  id: number;
  title: string;
  home_location: string;
  total_days: number;
  estimated_budget: number;
  travel_cost: number;
  base_cost: number;
  cities_sequence: string;
  hotels_sequence: string;
  activities_sequence: string;
  transport_sequence: string;
  is_live: boolean;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface LiveTrip {
  id: number;
  trip_id: number;
  profit_margin: number;
  final_cost: number;
  manager_contact: string;
  is_active: boolean;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface UserTrip {
  id: number;
  user_id: number;
  live_trip_id: number;
  enrollment_date: string;
  start_date: string;
  end_date: string;
  flights_info?: string;
  status: 'enrolled' | 'active' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
}

// Frontend display interfaces (derived from database data)
export interface PackageDisplay {
  id: number;
  name: string;
  destination: string;
  duration: string;
  price: number;
  originalPrice: number;
  image: string;
  rating: number;
  reviews: number;
  inclusions: string[];
  highlights: string[];
  description: string;
  itinerary: string;
  discount: string;
}

export interface TrendingDestination {
  id: number;
  name: string;
  country: string;
  image: string;
  price: string;
  duration: string;
  rating: number;
  discount: string;
}

export interface UserBooking {
  id: number;
  name: string;
  destination: string;
  dates: string;
  duration: string;
  price: number;
  status: string;
  image: string;
  bookingId: string;
}