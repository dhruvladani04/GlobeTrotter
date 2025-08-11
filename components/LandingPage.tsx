import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  Plane, 
  Hotel, 
  MapPin, 
  Calendar, 
  Users, 
  Search, 
  ArrowLeftRight, 
  Star,
  TrendingDown,
  Clock,
  Shield
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (screen: string, data?: any) => void;
  user?: { name: string; email: string } | null;
}

export function LandingPage({ onNavigate, user }: LandingPageProps) {
  const [activeTab, setActiveTab] = useState('flights');
  const [flightFrom, setFlightFrom] = useState('');
  const [flightTo, setFlightTo] = useState('');
  const [departDate, setDepartDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [passengers, setPassengers] = useState('1');
  
  const [hotelCity, setHotelCity] = useState('');
  const [checkinDate, setCheckinDate] = useState('');
  const [checkoutDate, setCheckoutDate] = useState('');
  const [rooms, setRooms] = useState('1');

  const handleFlightSearch = () => {
    onNavigate('flight-results', {
      from: flightFrom,
      to: flightTo,
      departDate,
      returnDate,
      passengers
    });
  };

  const handleHotelSearch = () => {
    onNavigate('hotel-results', {
      city: hotelCity,
      checkin: checkinDate,
      checkout: checkoutDate,
      rooms
    });
  };

  const topDestinations = [
    { name: 'Goa', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=300&h=200&fit=crop', price: '₹8,999' },
    { name: 'Dubai', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=300&h=200&fit=crop', price: '₹15,999' },
    { name: 'Manali', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop', price: '₹12,999' },
    { name: 'Kerala', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=300&h=200&fit=crop', price: '₹18,999' }
  ];

  const flightDeals = [
    { route: 'Delhi → Mumbai', price: '₹3,999', original: '₹5,999', discount: '33%' },
    { route: 'Bangalore → Goa', price: '₹4,499', original: '₹6,999', discount: '36%' },
    { route: 'Mumbai → Dubai', price: '₹12,999', original: '₹18,999', discount: '32%' },
    { route: 'Delhi → London', price: '₹35,999', original: '₹45,999', discount: '22%' }
  ];

  const services = [
    {
      icon: Shield,
      title: 'Travel Insurance',
      description: 'Comprehensive travel protection',
      link: 'insurance'
    },
    {
      icon: MapPin,
      title: 'Visa Services',
      description: 'Hassle-free visa processing',
      link: 'visa'
    },
    {
      icon: Clock,
      title: '24/7 Support',
      description: 'Round the clock assistance',
      link: 'support'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-blue-600 to-purple-700 text-white rounded-lg overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative z-10 p-8 md:p-12">
          <div className="max-w-4xl">
            <h1 className="text-white mb-4">India's Leading Online Travel Company</h1>
            <p className="text-white/90 text-lg mb-8">Book Flights, Hotels, Holiday Packages, Buses & More</p>
            
            {/* Search Widget */}
            <Card className="bg-white">
              <CardContent className="p-6">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-4 mb-6">
                    <TabsTrigger value="flights" className="flex items-center gap-2">
                      <Plane className="w-4 h-4" />
                      Flights
                    </TabsTrigger>
                    <TabsTrigger value="hotels" className="flex items-center gap-2">
                      <Hotel className="w-4 h-4" />
                      Hotels
                    </TabsTrigger>
                    <TabsTrigger value="packages" className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Packages
                    </TabsTrigger>
                    <TabsTrigger value="buses" className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Buses
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="flights">
                    <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-4">
                      <div className="space-y-2">
                        <Label>From</Label>
                        <Input
                          placeholder="Delhi"
                          value={flightFrom}
                          onChange={(e) => setFlightFrom(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>To</Label>
                        <Input
                          placeholder="Mumbai"
                          value={flightTo}
                          onChange={(e) => setFlightTo(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Departure</Label>
                        <Input
                          type="date"
                          value={departDate}
                          onChange={(e) => setDepartDate(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Return</Label>
                        <Input
                          type="date"
                          value={returnDate}
                          onChange={(e) => setReturnDate(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Passengers</Label>
                        <Input
                          type="number"
                          min="1"
                          max="9"
                          value={passengers}
                          onChange={(e) => setPassengers(e.target.value)}
                        />
                      </div>
                      <div className="flex items-end">
                        <Button onClick={handleFlightSearch} className="w-full">
                          <Search className="w-4 h-4 mr-2" />
                          Search
                        </Button>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="hotels">
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                      <div className="space-y-2">
                        <Label>City/Hotel</Label>
                        <Input
                          placeholder="Enter city or hotel"
                          value={hotelCity}
                          onChange={(e) => setHotelCity(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Check-in</Label>
                        <Input
                          type="date"
                          value={checkinDate}
                          onChange={(e) => setCheckinDate(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Check-out</Label>
                        <Input
                          type="date"
                          value={checkoutDate}
                          onChange={(e) => setCheckoutDate(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Rooms & Guests</Label>
                        <Input
                          value={`${rooms} Room, 2 Adults`}
                          readOnly
                        />
                      </div>
                      <div className="flex items-end">
                        <Button onClick={handleHotelSearch} className="w-full">
                          <Search className="w-4 h-4 mr-2" />
                          Search
                        </Button>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="packages">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label>From</Label>
                        <Input placeholder="Your city" />
                      </div>
                      <div className="space-y-2">
                        <Label>To</Label>
                        <Input placeholder="Destination" />
                      </div>
                      <div className="space-y-2">
                        <Label>Travel Date</Label>
                        <Input type="date" />
                      </div>
                      <div className="flex items-end">
                        <Button onClick={() => onNavigate('packages')} className="w-full">
                          <Search className="w-4 h-4 mr-2" />
                          Search
                        </Button>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="buses">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label>From</Label>
                        <Input placeholder="Departure city" />
                      </div>
                      <div className="space-y-2">
                        <Label>To</Label>
                        <Input placeholder="Destination city" />
                      </div>
                      <div className="space-y-2">
                        <Label>Travel Date</Label>
                        <Input type="date" />
                      </div>
                      <div className="flex items-end">
                        <Button onClick={() => onNavigate('buses')} className="w-full">
                          <Search className="w-4 h-4 mr-2" />
                          Search
                        </Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Flight Deals */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2>Flight Deals</h2>
          <Button variant="ghost" onClick={() => onNavigate('deals')}>
            View All Deals
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {flightDeals.map((deal, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{deal.route}</span>
                  <Badge variant="destructive">{deal.discount} OFF</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-green-600">{deal.price}</span>
                  <span className="text-sm text-muted-foreground line-through">{deal.original}</span>
                </div>
                <Button size="sm" className="w-full mt-3" onClick={() => onNavigate('flight-results')}>
                  Book Now
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Top Destinations */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2>Top Destinations</h2>
          <Button variant="ghost" onClick={() => onNavigate('destinations')}>
            Explore More
          </Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {topDestinations.map((destination, index) => (
            <Card key={index} className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
              <div className="aspect-[4/3] relative">
                <ImageWithFallback
                  src={destination.image}
                  alt={destination.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                  <h3 className="text-white font-medium">{destination.name}</h3>
                  <p className="text-white/80 text-sm">Starting from {destination.price}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Services */}
      <div>
        <h2 className="mb-6">Travel Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <Card key={index} className="text-center hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <Icon className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                  <h3 className="mb-2">{service.title}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{service.description}</p>
                  <Button variant="outline" onClick={() => onNavigate(service.link)}>
                    Learn More
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Why Choose Us */}
      <Card className="bg-blue-50">
        <CardContent className="p-8">
          <h2 className="text-center mb-8">Why Choose MakeMyTrip?</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl font-semibold text-blue-600 mb-2">25M+</div>
              <div className="text-sm text-muted-foreground">Happy Customers</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-green-600 mb-2">40M+</div>
              <div className="text-sm text-muted-foreground">Trips Booked</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-purple-600 mb-2">800+</div>
              <div className="text-sm text-muted-foreground">Airlines</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-orange-600 mb-2">24/7</div>
              <div className="text-sm text-muted-foreground">Customer Support</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}