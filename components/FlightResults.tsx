import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Slider } from './ui/slider';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { 
  Plane, 
  Clock, 
  ArrowRight, 
  Filter, 
  SortAsc, 
  Star,
  Wifi,
  Utensils,
  Monitor,
  ArrowLeft
} from 'lucide-react';

interface FlightResultsProps {
  searchData?: any;
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export function FlightResults({ searchData, onNavigate, onBack }: FlightResultsProps) {
  const [sortBy, setSortBy] = useState('price');
  const [priceRange, setPriceRange] = useState([5000, 50000]);
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [departureTime, setDepartureTime] = useState('');

  const flights = [
    {
      id: 1,
      airline: 'IndiGo',
      logo: '6E',
      flightNumber: '6E 473',
      departure: { time: '06:00', airport: 'DEL', city: 'Delhi' },
      arrival: { time: '08:30', airport: 'BOM', city: 'Mumbai' },
      duration: '2h 30m',
      stops: 'Non-stop',
      price: 6999,
      originalPrice: 8999,
      class: 'Economy',
      amenities: ['wifi', 'meals'],
      rating: 4.2,
      reviews: 1250
    },
    {
      id: 2,
      airline: 'Air India',
      logo: 'AI',
      flightNumber: 'AI 131',
      departure: { time: '09:15', airport: 'DEL', city: 'Delhi' },
      arrival: { time: '11:45', airport: 'BOM', city: 'Mumbai' },
      duration: '2h 30m',
      stops: 'Non-stop',
      price: 7299,
      originalPrice: 9299,
      class: 'Economy',
      amenities: ['wifi', 'meals', 'entertainment'],
      rating: 4.0,
      reviews: 980
    },
    {
      id: 3,
      airline: 'SpiceJet',
      logo: 'SG',
      flightNumber: 'SG 8709',
      departure: { time: '14:30', airport: 'DEL', city: 'Delhi' },
      arrival: { time: '17:00', airport: 'BOM', city: 'Mumbai' },
      duration: '2h 30m',
      stops: 'Non-stop',
      price: 5999,
      originalPrice: 7999,
      class: 'Economy',
      amenities: ['meals'],
      rating: 3.8,
      reviews: 750
    },
    {
      id: 4,
      airline: 'Vistara',
      logo: 'UK',
      flightNumber: 'UK 995',
      departure: { time: '18:45', airport: 'DEL', city: 'Delhi' },
      arrival: { time: '21:15', airport: 'BOM', city: 'Mumbai' },
      duration: '2h 30m',
      stops: 'Non-stop',
      price: 8999,
      originalPrice: 11999,
      class: 'Economy',
      amenities: ['wifi', 'meals', 'entertainment'],
      rating: 4.5,
      reviews: 1580
    }
  ];

  const airlines = ['IndiGo', 'Air India', 'SpiceJet', 'Vistara', 'GoAir'];
  const timeSlots = [
    { label: 'Early Morning', value: 'early', time: '6AM - 12PM' },
    { label: 'Afternoon', value: 'afternoon', time: '12PM - 6PM' },
    { label: 'Evening', value: 'evening', time: '6PM - 12AM' }
  ];

  const getAmenityIcon = (amenity: string) => {
    switch (amenity) {
      case 'wifi': return <Wifi className="w-4 h-4" />;
      case 'meals': return <Utensils className="w-4 h-4" />;
      case 'entertainment': return <Monitor className="w-4 h-4" />;
      default: return null;
    }
  };

  const handleBookFlight = (flight: any) => {
    onNavigate('flight-booking', { flight });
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
            <h1>Flight Search Results</h1>
            <p className="text-muted-foreground">
              {searchData?.from || 'Delhi'} → {searchData?.to || 'Mumbai'} • {searchData?.departDate || 'Today'} • {searchData?.passengers || '1'} Passenger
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
                <Label>Price Range</Label>
                <Slider
                  value={priceRange}
                  onValueChange={setPriceRange}
                  min={3000}
                  max={50000}
                  step={1000}
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>₹{priceRange[0].toLocaleString()}</span>
                  <span>₹{priceRange[1].toLocaleString()}</span>
                </div>
              </div>

              <Separator />

              {/* Airlines */}
              <div className="space-y-3">
                <Label>Airlines</Label>
                <div className="space-y-2">
                  {airlines.map((airline) => (
                    <div key={airline} className="flex items-center space-x-2">
                      <Checkbox 
                        id={airline}
                        checked={selectedAirlines.includes(airline)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedAirlines([...selectedAirlines, airline]);
                          } else {
                            setSelectedAirlines(selectedAirlines.filter(a => a !== airline));
                          }
                        }}
                      />
                      <Label htmlFor={airline} className="text-sm">{airline}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Departure Time */}
              <div className="space-y-3">
                <Label>Departure Time</Label>
                <div className="space-y-2">
                  {timeSlots.map((slot) => (
                    <div key={slot.value} className="flex items-center space-x-2">
                      <Checkbox 
                        id={slot.value}
                        checked={departureTime === slot.value}
                        onCheckedChange={() => setDepartureTime(slot.value)}
                      />
                      <Label htmlFor={slot.value} className="text-sm">
                        <div>
                          <div>{slot.label}</div>
                          <div className="text-xs text-muted-foreground">{slot.time}</div>
                        </div>
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Flight Results */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground">{flights.length} flights found</p>
            <div className="flex items-center gap-2">
              <Label className="text-sm">Sort by:</Label>
              <select 
                className="text-sm border rounded px-2 py-1"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="price">Price: Low to High</option>
                <option value="duration">Duration</option>
                <option value="departure">Departure Time</option>
                <option value="rating">Rating</option>
              </select>
            </div>
          </div>

          {flights.map((flight) => (
            <Card key={flight.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-center">
                  {/* Airline Info */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="font-semibold text-blue-600 text-sm">{flight.logo}</span>
                    </div>
                    <div>
                      <div className="font-medium">{flight.airline}</div>
                      <div className="text-sm text-muted-foreground">{flight.flightNumber}</div>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-xs">{flight.rating}</span>
                        <span className="text-xs text-muted-foreground">({flight.reviews})</span>
                      </div>
                    </div>
                  </div>

                  {/* Flight Details */}
                  <div className="lg:col-span-2">
                    <div className="flex items-center justify-between">
                      <div className="text-center">
                        <div className="font-semibold text-lg">{flight.departure.time}</div>
                        <div className="text-sm text-muted-foreground">{flight.departure.airport}</div>
                        <div className="text-xs text-muted-foreground">{flight.departure.city}</div>
                      </div>
                      
                      <div className="flex-1 px-4">
                        <div className="flex items-center justify-center gap-2 text-muted-foreground">
                          <div className="flex-1 border-t border-dashed"></div>
                          <div className="text-xs text-center">
                            <div>{flight.duration}</div>
                            <div className="text-green-600">{flight.stops}</div>
                          </div>
                          <div className="flex-1 border-t border-dashed"></div>
                        </div>
                      </div>
                      
                      <div className="text-center">
                        <div className="font-semibold text-lg">{flight.arrival.time}</div>
                        <div className="text-sm text-muted-foreground">{flight.arrival.airport}</div>
                        <div className="text-xs text-muted-foreground">{flight.arrival.city}</div>
                      </div>
                    </div>

                    {/* Amenities */}
                    <div className="flex items-center gap-2 mt-3 justify-center">
                      {flight.amenities.map((amenity, index) => (
                        <div key={index} className="flex items-center gap-1 text-xs text-muted-foreground">
                          {getAmenityIcon(amenity)}
                          <span className="capitalize">{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Price & Booking */}
                  <div className="text-right">
                    <div className="space-y-2">
                      <div>
                        <div className="text-xs text-muted-foreground line-through">₹{flight.originalPrice.toLocaleString()}</div>
                        <div className="text-xl font-semibold text-green-600">₹{flight.price.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground">per person</div>
                      </div>
                      <Button 
                        onClick={() => handleBookFlight(flight)}
                        className="w-full"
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
              </CardContent>
            </Card>
          ))}

          {/* Load More */}
          <div className="text-center">
            <Button variant="outline">Load More Flights</Button>
          </div>
        </div>
      </div>
    </div>
  );
}