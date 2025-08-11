import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Slider } from './ui/slider';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  MapPin, 
  Star, 
  Wifi, 
  Car, 
  Utensils, 
  Dumbbell, 
  Coffee,
  ArrowLeft,
  Filter,
  SortAsc,
  Heart
} from 'lucide-react';

interface HotelResultsProps {
  searchData?: any;
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export function HotelResults({ searchData, onNavigate, onBack }: HotelResultsProps) {
  const [sortBy, setSortBy] = useState('price');
  const [priceRange, setPriceRange] = useState([2000, 15000]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [starRating, setStarRating] = useState<number[]>([]);

  const hotels = [
    {
      id: 1,
      name: 'The Taj Mahal Palace',
      location: 'Colaba, Mumbai',
      rating: 4.5,
      reviews: 2850,
      price: 12999,
      originalPrice: 15999,
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop',
      amenities: ['wifi', 'parking', 'restaurant', 'gym', 'spa'],
      starRating: 5,
      description: 'Luxury heritage hotel with stunning views of the Gateway of India',
      distance: '0.5 km from city center',
      freeBreakfast: true,
      freeCancellation: true
    },
    {
      id: 2,
      name: 'JW Marriott Mumbai Sahar',
      location: 'Andheri East, Mumbai',
      rating: 4.3,
      reviews: 1920,
      price: 8999,
      originalPrice: 11999,
      image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400&h=300&fit=crop',
      amenities: ['wifi', 'parking', 'restaurant', 'gym', 'pool'],
      starRating: 5,
      description: 'Modern luxury hotel near Mumbai airport',
      distance: '2.1 km from airport',
      freeBreakfast: false,
      freeCancellation: true
    },
    {
      id: 3,
      name: 'Hotel Marine Plaza',
      location: 'Marine Drive, Mumbai',
      rating: 4.1,
      reviews: 1450,
      price: 5999,
      originalPrice: 7999,
      image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400&h=300&fit=crop',
      amenities: ['wifi', 'restaurant', 'gym'],
      starRating: 4,
      description: 'Comfortable hotel with sea view on Marine Drive',
      distance: '1.2 km from city center',
      freeBreakfast: true,
      freeCancellation: false
    },
    {
      id: 4,
      name: 'The Oberoi Mumbai',
      location: 'Nariman Point, Mumbai',
      rating: 4.7,
      reviews: 3200,
      price: 18999,
      originalPrice: 22999,
      image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&h=300&fit=crop',
      amenities: ['wifi', 'parking', 'restaurant', 'gym', 'spa', 'pool'],
      starRating: 5,
      description: 'Ultra-luxury hotel with panoramic views of the Arabian Sea',
      distance: '0.8 km from business district',
      freeBreakfast: true,
      freeCancellation: true
    }
  ];

  const amenities = [
    { id: 'wifi', label: 'Free WiFi', icon: Wifi },
    { id: 'parking', label: 'Free Parking', icon: Car },
    { id: 'restaurant', label: 'Restaurant', icon: Utensils },
    { id: 'gym', label: 'Fitness Center', icon: Dumbbell },
    { id: 'spa', label: 'Spa', icon: Coffee },
    { id: 'pool', label: 'Swimming Pool', icon: Coffee }
  ];

  const getAmenityIcon = (amenity: string) => {
    const amenityItem = amenities.find(a => a.id === amenity);
    if (amenityItem) {
      const Icon = amenityItem.icon;
      return <Icon className="w-4 h-4" />;
    }
    return null;
  };

  const handleBookHotel = (hotel: any) => {
    onNavigate('hotel-booking', { hotel });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1>Hotel Search Results</h1>
            <p className="text-muted-foreground">
              {searchData?.city || 'Mumbai'} • {searchData?.checkin || 'Today'} - {searchData?.checkout || 'Tomorrow'} • {searchData?.rooms || '1'} Room
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
          <Button variant="outline" size="sm">
            <SortAsc className="w-4 h-4 mr-2" />
            Sort
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Filters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Price Range */}
              <div className="space-y-3">
                <Label>Price per night</Label>
                <Slider
                  value={priceRange}
                  onValueChange={setPriceRange}
                  min={1000}
                  max={30000}
                  step={500}
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>₹{priceRange[0].toLocaleString()}</span>
                  <span>₹{priceRange[1].toLocaleString()}</span>
                </div>
              </div>

              <Separator />

              {/* Star Rating */}
              <div className="space-y-3">
                <Label>Star Rating</Label>
                <div className="space-y-2">
                  {[5, 4, 3, 2].map((stars) => (
                    <div key={stars} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`${stars}-star`}
                        checked={starRating.includes(stars)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setStarRating([...starRating, stars]);
                          } else {
                            setStarRating(starRating.filter(s => s !== stars));
                          }
                        }}
                      />
                      <Label htmlFor={`${stars}-star`} className="flex items-center gap-1">
                        {Array.from({ length: stars }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        ))}
                        <span className="text-sm ml-1">{stars} Star</span>
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Amenities */}
              <div className="space-y-3">
                <Label>Amenities</Label>
                <div className="space-y-2">
                  {amenities.map((amenity) => (
                    <div key={amenity.id} className="flex items-center space-x-2">
                      <Checkbox 
                        id={amenity.id}
                        checked={selectedAmenities.includes(amenity.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedAmenities([...selectedAmenities, amenity.id]);
                          } else {
                            setSelectedAmenities(selectedAmenities.filter(a => a !== amenity.id));
                          }
                        }}
                      />
                      <Label htmlFor={amenity.id} className="flex items-center gap-2 text-sm">
                        <amenity.icon className="w-4 h-4" />
                        {amenity.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Hotel Results */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground">{hotels.length} hotels found</p>
            <div className="flex items-center gap-2">
              <Label className="text-sm">Sort by:</Label>
              <select 
                className="text-sm border rounded px-2 py-1"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="price">Price: Low to High</option>
                <option value="rating">Guest Rating</option>
                <option value="distance">Distance</option>
                <option value="popularity">Popularity</option>
              </select>
            </div>
          </div>

          {hotels.map((hotel) => (
            <Card key={hotel.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-0">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
                  {/* Hotel Image */}
                  <div className="relative aspect-[4/3] lg:aspect-[4/4]">
                    <ImageWithFallback
                      src={hotel.image}
                      alt={hotel.name}
                      className="w-full h-full object-cover rounded-l-lg"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                    >
                      <Heart className="w-4 h-4" />
                    </Button>
                    {hotel.freeCancellation && (
                      <Badge className="absolute bottom-2 left-2 bg-green-600">
                        Free Cancellation
                      </Badge>
                    )}
                  </div>

                  {/* Hotel Details */}
                  <div className="lg:col-span-2 p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-lg">{hotel.name}</h3>
                          <div className="flex items-center">
                            {Array.from({ length: hotel.starRating }).map((_, i) => (
                              <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            ))}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                          <MapPin className="w-4 h-4" />
                          <span>{hotel.location}</span>
                          <span>•</span>
                          <span>{hotel.distance}</span>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-3">{hotel.description}</p>
                        
                        <div className="flex items-center gap-1 mb-3">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{hotel.rating}</span>
                          <span className="text-sm text-muted-foreground">({hotel.reviews} reviews)</span>
                        </div>

                        {/* Amenities */}
                        <div className="flex flex-wrap gap-2 mb-4">
                          {hotel.amenities.slice(0, 4).map((amenity, index) => (
                            <div key={index} className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                              {getAmenityIcon(amenity)}
                              <span className="capitalize">{amenity}</span>
                            </div>
                          ))}
                          {hotel.amenities.length > 4 && (
                            <span className="text-xs text-blue-600">+{hotel.amenities.length - 4} more</span>
                          )}
                        </div>

                        {hotel.freeBreakfast && (
                          <Badge variant="secondary" className="text-xs">
                            Free Breakfast Included
                          </Badge>
                        )}
                      </div>

                      {/* Price & Booking */}
                      <div className="text-right ml-4">
                        <div className="space-y-2">
                          <div>
                            <div className="text-xs text-muted-foreground line-through">₹{hotel.originalPrice.toLocaleString()}</div>
                            <div className="text-xl font-semibold text-green-600">₹{hotel.price.toLocaleString()}</div>
                            <div className="text-xs text-muted-foreground">per night</div>
                          </div>
                          <Button 
                            onClick={() => handleBookHotel(hotel)}
                            className="w-full min-w-[120px]"
                          >
                            Book Now
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full"
                          >
                            View Details
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Load More */}
          <div className="text-center">
            <Button variant="outline">Load More Hotels</Button>
          </div>
        </div>
      </div>
    </div>
  );
}