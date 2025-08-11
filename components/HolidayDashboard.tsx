import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  MapPin, 
  Calendar, 
  Search, 
  Star,
  Package,
  AlertCircle,
  Users,
  Clock
} from 'lucide-react';
import { trendingDestinations } from '../data/packages';
import { pastTrips } from '../data/bookings';
import { packageController } from '../controllers/packageController';

interface HolidayDashboardProps {
  user: { name: string; email: string };
  onNavigate: (screen: string, data?: any) => void;
}

export function HolidayDashboard({ user, onNavigate }: HolidayDashboardProps) {
  const [packageSearch, setPackageSearch] = useState({
    from: '',
    to: '',
    departure: '',
    return: '',
    passengers: '2'
  });
  const [searchError, setSearchError] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Data is now imported from centralized data files with fallbacks
  const safePastTrips = pastTrips || [];
  const safeTrendingDestinations = trendingDestinations || [];

  const validateSearch = () => {
    // Reset previous errors
    setSearchError('');

    // Check if destination is provided
    if (!packageSearch.to.trim()) {
      setSearchError('Please enter a destination to search for packages.');
      return false;
    }

    // Check if departure date is provided
    if (!packageSearch.departure) {
      setSearchError('Please select a departure date.');
      return false;
    }

    // Check if departure date is not in the past
    const departureDate = new Date(packageSearch.departure);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (departureDate < today) {
      setSearchError('Departure date cannot be in the past.');
      return false;
    }

    // Check if return date is after departure date (if provided)
    if (packageSearch.return) {
      const returnDate = new Date(packageSearch.return);
      if (returnDate <= departureDate) {
        setSearchError('Return date must be after departure date.');
        return false;
      }

      // Check for reasonable trip duration (max 30 days for packages)
      const daysDiff = Math.ceil((returnDate.getTime() - departureDate.getTime()) / (1000 * 3600 * 24));
      if (daysDiff > 30) {
        setSearchError('Trip duration cannot exceed 30 days for package tours.');
        return false;
      }
    }

    return true;
  };

  const handleSearch = async () => {
    if (!validateSearch()) {
      return;
    }

    setIsSearching(true);
    setSearchError('');

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Search for packages using the controller
      const searchResult = packageController.searchPackagesWithResults(packageSearch);

      if (!searchResult.hasResults) {
        setSearchError(`No packages found for "${packageSearch.to}". Try different dates or destinations.`);
        setIsSearching(false);
        return;
      }

      // Navigate to results if packages found
      onNavigate('package-results', {
        ...packageSearch,
        searchResult
      });
    } catch (error) {
      setSearchError('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleTrendingDestinationClick = (destination: any) => {
    // Pre-fill search with destination and navigate to destinations page
    setPackageSearch(prev => ({
      ...prev,
      to: destination.name
    }));
    onNavigate('destinations', { selectedDestination: destination });
  };

  const handleRecentTripClick = (trip: any) => {
    // Navigate to my trips page
    onNavigate('my-trips');
  };

  return (
    <div className="space-y-8">
      {/* Hero Section with Search */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white rounded-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4">Welcome back, {user.name}!</h1>
          <p className="text-white/90">Discover amazing holiday packages</p>
        </div>
        
        <Card className="bg-white">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Package className="w-5 h-5 text-blue-600" />
              <h3 className="text-gray-900">Search Holiday Packages</h3>
            </div>
            
            {searchError && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{searchError}</AlertDescription>
              </Alert>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="space-y-2">
                <Label>From</Label>
                <Input
                  placeholder="Your City"
                  value={packageSearch.from}
                  onChange={(e) => setPackageSearch({...packageSearch, from: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>To *</Label>
                <Input
                  placeholder="Destination"
                  value={packageSearch.to}
                  onChange={(e) => {
                    setPackageSearch({...packageSearch, to: e.target.value});
                    if (searchError) setSearchError('');
                  }}
                  className={searchError && !packageSearch.to ? 'border-red-300' : ''}
                />
              </div>
              <div className="space-y-2">
                <Label>Departure *</Label>
                <Input
                  type="date"
                  value={packageSearch.departure}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => {
                    setPackageSearch({...packageSearch, departure: e.target.value});
                    if (searchError) setSearchError('');
                  }}
                  className={searchError && !packageSearch.departure ? 'border-red-300' : ''}
                />
              </div>
              <div className="space-y-2">
                <Label>Return</Label>
                <Input
                  type="date"
                  value={packageSearch.return}
                  min={packageSearch.departure || new Date().toISOString().split('T')[0]}
                  onChange={(e) => {
                    setPackageSearch({...packageSearch, return: e.target.value});
                    if (searchError) setSearchError('');
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label>Travelers</Label>
                <select 
                  className="w-full p-2 border rounded-md"
                  value={packageSearch.passengers}
                  onChange={(e) => setPackageSearch({...packageSearch, passengers: e.target.value})}
                >
                  <option value="1">1 Person</option>
                  <option value="2">2 People</option>
                  <option value="3">3 People</option>
                  <option value="4">4 People</option>
                  <option value="5">5+ People</option>
                </select>
              </div>
              <div className="flex items-end">
                <Button 
                  onClick={handleSearch} 
                  className="w-full"
                  disabled={isSearching}
                >
                  {isSearching ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 mr-2" />
                      Search
                    </>
                  )}
                </Button>
              </div>
            </div>
            
            <div className="text-xs text-muted-foreground mt-2">
              * Required fields
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Past Trips */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2>Your Recent Trips</h2>
          <Button variant="ghost" onClick={() => onNavigate('my-trips')}>
            View All Bookings
          </Button>
        </div>
        
        {safePastTrips.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {safePastTrips.map((trip) => (
              <Card 
                key={trip.id} 
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleRecentTripClick(trip)}
              >
                <div className="flex">
                  <div className="w-32 h-24 relative flex-shrink-0">
                    <ImageWithFallback
                      src={trip.image}
                      alt={trip.name}
                      className="w-full h-full object-cover rounded-l-lg"
                    />
                  </div>
                  <div className="p-4 flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium">{trip.name}</h4>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3" />
                          {trip.destination}
                        </p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          <Calendar className="w-3 h-3" />
                          {trip.dates} • {trip.duration}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant="secondary">{trip.status}</Badge>
                        <div className="flex items-center gap-1 mt-2">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs">{trip.rating}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-8 text-center">
              <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">No past trips yet</p>
              <Button onClick={() => onNavigate('destinations')}>
                Explore Destinations
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Trending Destinations */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2>Trending Destinations</h2>
          <Button variant="ghost" onClick={() => onNavigate('destinations')}>
            View All Destinations
          </Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {safeTrendingDestinations.map((destination, index) => (
            <Card 
              key={index} 
              className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
              onClick={() => handleTrendingDestinationClick(destination)}
            >
              <div className="aspect-[4/3] relative">
                <ImageWithFallback
                  src={destination.image}
                  alt={destination.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <Badge 
                  variant="destructive" 
                  className="absolute top-2 right-2 text-xs"
                >
                  {destination.discount} OFF
                </Badge>
              </div>
              <CardContent className="p-3">
                <h4 className="font-medium truncate">{destination.name}</h4>
                <p className="text-xs text-muted-foreground mb-2">{destination.country}</p>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-green-600">{destination.price}</div>
                    <div className="text-xs text-muted-foreground">{destination.duration}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs">{destination.rating}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div>
        <Card>
          <CardContent className="p-8">
            <h2 className="text-center mb-8">Why Choose HolidayHub?</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-2xl font-semibold text-blue-600 mb-2">10M+</div>
                <div className="text-sm text-muted-foreground">Happy Travelers</div>
              </div>
              <div>
                <div className="text-2xl font-semibold text-green-600 mb-2">50K+</div>
                <div className="text-sm text-muted-foreground">Packages Booked</div>
              </div>
              <div>
                <div className="text-2xl font-semibold text-purple-600 mb-2">500+</div>
                <div className="text-sm text-muted-foreground">Destinations</div>
              </div>
              <div>
                <div className="text-2xl font-semibold text-orange-600 mb-2">24/7</div>
                <div className="text-sm text-muted-foreground">Support</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}