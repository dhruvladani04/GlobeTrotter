import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  Search,
  MapPin,
  Star,
  Heart,
  Plus,
  Hotel,
  Car,
  Plane,
  Clock,
  Users,
  CreditCard
} from 'lucide-react';
import { trendingDestinations } from '../data/packages';
import { apiCall } from '../utils/supabase/client';

interface DestinationsProps {
  onNavigate: (screen: string, data?: any) => void;
  selectedDestination?: any;
}

export function Destinations({ onNavigate, selectedDestination }: DestinationsProps) {
  const [searchQuery, setSearchQuery] = useState(selectedDestination?.name || '');
  const [costPerPerson, setCostPerPerson] = useState('');
  const [numberOfDays, setNumberOfDays] = useState('');
  const [transportIncluded, setTransportIncluded] = useState('');
  const [hotelCategory, setHotelCategory] = useState('');
  const [sortBy, setSortBy] = useState('popularity');
  const [likedDestinations, setLikedDestinations] = useState<number[]>([]);

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    try {
      const response = await apiCall('/user/wishlist', {}, true);
      const wishlistIds = response.wishlist || [];
      setLikedDestinations(wishlistIds.map((id: string) => parseInt(id)));
    } catch (err) {
      console.error('Failed to load wishlist:', err);
      // User might not be logged in, that's ok - just keep empty wishlist
      setLikedDestinations([]);
    }
  };

  const handleLike = async (destinationId: number) => {
    try {
      const isCurrentlyLiked = likedDestinations.includes(destinationId);
      
      if (isCurrentlyLiked) {
        await apiCall(`/user/wishlist/${destinationId}`, {
          method: 'DELETE'
        }, true);
        setLikedDestinations(prev => prev.filter(id => id !== destinationId));
      } else {
        await apiCall('/user/wishlist', {
          method: 'POST',
          body: JSON.stringify({ destinationId: destinationId.toString() })
        }, true);
        setLikedDestinations(prev => [...prev, destinationId]);
      }
    } catch (err) {
      console.error('Failed to update wishlist:', err);
      // Might need authentication, redirect to login
      if (err instanceof Error && (err.message.includes('Authentication required') || err.message.includes('Session expired'))) {
        onNavigate('login');
      }
    }
  };

  const handleBookNow = (destination: any) => {
    // Redirect to payment placeholder
    onNavigate('make-payment', { destination });
  };

  const handleDestinationClick = (destination: any) => {
    // Navigate to hotel selection with price changes
    onNavigate('destination-details', { destination });
  };

  const handleCreateTrip = () => {
    onNavigate('create-trip');
  };

  // Filter destinations based on search and filters
  const filteredDestinations = trendingDestinations
    .filter(dest => 
      dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.country.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return parseInt(a.price.replace(/[₹,]/g, '')) - parseInt(b.price.replace(/[₹,]/g, ''));
        case 'price-high':
          return parseInt(b.price.replace(/[₹,]/g, '')) - parseInt(a.price.replace(/[₹,]/g, ''));
        case 'rating':
          return b.rating - a.rating;
        case 'popularity':
        default:
          return b.rating - a.rating; // Use rating as popularity metric
      }
    });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1>Destinations</h1>
          <p className="text-muted-foreground">Explore amazing destinations around the world</p>
        </div>
        <Button onClick={handleCreateTrip} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Create Your Trip
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            <div className="space-y-2">
              <Label>Search Destination</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search destinations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Cost Per Person</Label>
              <Input
                placeholder="₹ Budget"
                value={costPerPerson}
                onChange={(e) => setCostPerPerson(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Number of Days</Label>
              <Select value={numberOfDays} onValueChange={setNumberOfDays}>
                <SelectTrigger>
                  <SelectValue placeholder="Days" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2-3">2-3 Days</SelectItem>
                  <SelectItem value="4-5">4-5 Days</SelectItem>
                  <SelectItem value="6-7">6-7 Days</SelectItem>
                  <SelectItem value="8+">8+ Days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Transport Included</Label>
              <Select value={transportIncluded} onValueChange={setTransportIncluded}>
                <SelectTrigger>
                  <SelectValue placeholder="Transport" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="included">Included</SelectItem>
                  <SelectItem value="not-included">Not Included</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Hotel Category</Label>
              <Select value={hotelCategory} onValueChange={setHotelCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Hotel" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3-star">3 Star</SelectItem>
                  <SelectItem value="4-star">4 Star</SelectItem>
                  <SelectItem value="5-star">5 Star</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Sort By</Label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popularity">Popularity</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="rating">Rating</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground">{filteredDestinations.length} destinations found</p>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Sorted by:</span>
          <Badge variant="outline">{sortBy.replace('-', ' ')}</Badge>
        </div>
      </div>

      {/* Destinations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDestinations.map((destination) => (
          <Card 
            key={destination.id} 
            className="overflow-hidden group hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => handleDestinationClick(destination)}
          >
            <div className="relative">
              <div className="aspect-[4/3] relative">
                <ImageWithFallback
                  src={destination.image}
                  alt={destination.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLike(destination.id);
                  }}
                >
                  <Heart 
                    className={`w-4 h-4 ${
                      likedDestinations.includes(destination.id) 
                        ? 'fill-red-500 text-red-500' 
                        : 'text-gray-600'
                    }`} 
                  />
                </Button>
                <Badge 
                  variant="destructive" 
                  className="absolute bottom-2 left-2"
                >
                  {destination.discount} OFF
                </Badge>
              </div>
            </div>

            <CardContent className="p-4">
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-lg">{destination.name}</h3>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span>{destination.country}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{destination.duration}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span>{destination.rating}</span>
                    <span className="text-muted-foreground">(248 reviews)</span>
                  </div>
                </div>

                {/* Package Inclusions */}
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Hotel className="w-3 h-3" />
                    <span>Hotels</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Plane className="w-3 h-3" />
                    <span>Flights</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Car className="w-3 h-3" />
                    <span>Transfers</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xl font-semibold text-green-600">{destination.price}</div>
                    <div className="text-xs text-muted-foreground">per person</div>
                  </div>
                </div>

                <Button 
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleBookNow(destination);
                  }}
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Book Now
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredDestinations.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <div>
                <h3 className="text-lg font-medium">No destinations found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search criteria or browse all destinations
                </p>
              </div>
              <Button onClick={() => setSearchQuery('')}>
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}