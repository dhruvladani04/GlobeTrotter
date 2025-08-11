import { PackageDisplay, TrendingDestination } from './types';

export const dummyPackages: PackageDisplay[] = [
  {
    id: 1,
    name: "Dubai Delights",
    destination: "Dubai, UAE",
    duration: "4 Days 3 Nights",
    price: 25999,
    originalPrice: 32999,
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=500&h=300&fit=crop",
    rating: 4.6,
    reviews: 1850,
    inclusions: ["flights", "hotels", "transfers", "sightseeing"],
    highlights: ["Burj Khalifa", "Dubai Mall", "Desert Safari", "Marina Cruise"],
    description: "Experience the glittering city of Dubai with luxury stays and exciting adventures",
    itinerary: "3N Dubai",
    discount: "21% OFF"
  },
  {
    id: 2,
    name: "Tropical Maldives",
    destination: "Maldives",
    duration: "5 Days 4 Nights",
    price: 45999,
    originalPrice: 58999,
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=300&fit=crop",
    rating: 4.8,
    reviews: 2340,
    inclusions: ["flights", "hotels", "meals", "transfers"],
    highlights: ["Water Villa", "Snorkeling", "Sunset Cruise", "Spa Treatment"],
    description: "Unwind in paradise with overwater bungalows and crystal clear waters",
    itinerary: "4N Maldives",
    discount: "22% OFF"
  },
  {
    id: 3,
    name: "Thailand Explorer",
    destination: "Bangkok & Phuket",
    duration: "6 Days 5 Nights",
    price: 18999,
    originalPrice: 26999,
    image: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=500&h=300&fit=crop",
    rating: 4.4,
    reviews: 1920,
    inclusions: ["flights", "hotels", "transfers", "breakfast"],
    highlights: ["Grand Palace", "Phi Phi Island", "Thai Massage", "Street Food Tour"],
    description: "Discover the Land of Smiles with cultural experiences and beach relaxation",
    itinerary: "2N Bangkok + 3N Phuket",
    discount: "30% OFF"
  },
  {
    id: 4,
    name: "Bali Bliss",
    destination: "Bali, Indonesia",
    duration: "5 Days 4 Nights",
    price: 22999,
    originalPrice: 29999,
    image: "https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=500&h=300&fit=crop",
    rating: 4.7,
    reviews: 2150,
    inclusions: ["flights", "hotels", "transfers", "sightseeing"],
    highlights: ["Ubud Rice Terraces", "Temple Tours", "Beach Clubs", "Volcano Trek"],
    description: "Experience the Island of Gods with spiritual temples and stunning landscapes",
    itinerary: "2N Ubud + 2N Seminyak",
    discount: "23% OFF"
  },
  {
    id: 5,
    name: "Singapore Stopover",
    destination: "Singapore",
    duration: "4 Days 3 Nights",
    price: 28999,
    originalPrice: 35999,
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=500&h=300&fit=crop",
    rating: 4.5,
    reviews: 1680,
    inclusions: ["flights", "hotels", "transfers", "city tour"],
    highlights: ["Marina Bay Sands", "Gardens by the Bay", "Sentosa Island", "Hawker Centers"],
    description: "Explore the Lion City with modern attractions and diverse cuisine",
    itinerary: "3N Singapore",
    discount: "19% OFF"
  }
];

export const trendingDestinations: TrendingDestination[] = [
  {
    id: 1,
    name: 'Dubai',
    country: 'UAE',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400&h=300&fit=crop',
    price: '₹25,999',
    duration: '4D/3N',
    rating: 4.6,
    discount: '25%'
  },
  {
    id: 2,
    name: 'Maldives',
    country: 'Maldives',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
    price: '₹45,999',
    duration: '5D/4N',
    rating: 4.8,
    discount: '20%'
  },
  {
    id: 3,
    name: 'Thailand',
    country: 'Thailand',
    image: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=400&h=300&fit=crop',
    price: '₹18,999',
    duration: '6D/5N',
    rating: 4.4,
    discount: '30%'
  },
  {
    id: 4,
    name: 'Bali',
    country: 'Indonesia',
    image: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=400&h=300&fit=crop',
    price: '₹22,999',
    duration: '5D/4N',
    rating: 4.7,
    discount: '15%'
  },
  {
    id: 5,
    name: 'Singapore',
    country: 'Singapore',
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=400&h=300&fit=crop',
    price: '₹28,999',
    duration: '4D/3N',
    rating: 4.5,
    discount: '18%'
  },
  {
    id: 6,
    name: 'Manali',
    country: 'India',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
    price: '₹12,999',
    duration: '5D/4N',
    rating: 4.3,
    discount: '35%'
  }
];