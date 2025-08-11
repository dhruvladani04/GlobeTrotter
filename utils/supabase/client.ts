import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

export const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

// Helper function to make authenticated API calls to our server
export async function apiCall(endpoint: string, options: RequestInit = {}, requireAuth: boolean = false) {
  try {
    const session = await supabase.auth.getSession();
    let token = publicAnonKey;

    // For protected endpoints, we need a valid session token
    if (requireAuth || endpoint.includes('/user/') || endpoint.includes('/admin/') || endpoint.includes('/bookings')) {
      if (session.data.session?.access_token) {
        token = session.data.session.access_token;
      } else {
        throw new Error('Authentication required. Please log in.');
      }
    }

    const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-0899184c${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch (parseError) {
        errorData = { error: `Server returned ${response.status} - ${response.statusText}` };
      }
      
      // Handle authentication errors specifically
      if (response.status === 401) {
        // Clear any stale session
        await supabase.auth.signOut();
        throw new Error('Session expired. Please log in again.');
      }
      
      // Handle 403 errors (like edge function deployment issues)
      if (response.status === 403) {
        throw new Error('Access forbidden. The server function may be temporarily unavailable.');
      }
      
      throw new Error(errorData.error || `API call failed (${response.status}): ${response.statusText}`);
    }

    return response.json();
  } catch (error) {
    console.error(`API call to ${endpoint} failed:`, error);
    
    // For certain endpoints, try to provide fallback data from local storage or static data
    if (endpoint === '/packages' && !requireAuth) {
      console.warn('Using fallback package data due to API failure');
      return { packages: getFallbackPackages() };
    }
    
    throw error;
  }
}

// Fallback data for when API is unavailable
function getFallbackPackages() {
  return [
    {
      id: '1',
      name: 'Tropical Paradise Getaway',
      destination: 'Maldives',
      duration: '5 Days 4 Nights',
      price: 45999,
      originalPrice: 55999,
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=300&fit=crop',
      rating: 4.8,
      reviews: 256,
      inclusions: ['flights', 'hotels', 'meals', 'transfers'],
      highlights: ['Water Villa Stay', 'Sunset Cruise', 'Spa Treatment'],
      description: 'Experience luxury in the pristine waters of the Maldives with overwater villas and world-class service.',
      itinerary: 'Day 1: Arrival\nDay 2-4: Water activities and relaxation\nDay 5: Departure',
      discount: '18% OFF'
    },
    {
      id: '2',
      name: 'Royal Rajasthan Heritage Tour',
      destination: 'Rajasthan, India',
      duration: '7 Days 6 Nights',
      price: 28999,
      originalPrice: 35999,
      image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=500&h=300&fit=crop',
      rating: 4.6,
      reviews: 189,
      inclusions: ['hotels', 'meals', 'transfers', 'sightseeing'],
      highlights: ['Udaipur Palace', 'Desert Safari', 'Cultural Shows'],
      description: 'Discover the royal heritage of Rajasthan with magnificent palaces, forts, and cultural experiences.',
      itinerary: 'Day 1: Arrival in Jaipur\nDay 2-3: Udaipur exploration\nDay 4-5: Jodhpur and desert\nDay 6-7: Return journey',
      discount: '20% OFF'
    },
    {
      id: '3',
      name: 'Swiss Alps Adventure',
      destination: 'Switzerland',
      duration: '6 Days 5 Nights',
      price: 89999,
      originalPrice: 109999,
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=300&fit=crop',
      rating: 4.9,
      reviews: 178,
      inclusions: ['flights', 'hotels', 'breakfast', 'transfers'],
      highlights: ['Jungfraujoch', 'Lake Geneva', 'Cable Car Rides'],
      description: 'Adventure through the stunning Swiss Alps with breathtaking mountain views and alpine experiences.',
      itinerary: 'Day 1: Arrival in Zurich\nDay 2-4: Alpine adventures\nDay 5-6: Lake regions and departure',
      discount: '18% OFF'
    }
  ];
}