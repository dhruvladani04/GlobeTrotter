import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { CalendarDays, MapPin, Plus, TrendingUp } from 'lucide-react';

interface DashboardProps {
  user: { name: string; email: string };
  onNavigate: (screen: string) => void;
}

export function Dashboard({ user, onNavigate }: DashboardProps) {
  const upcomingTrips = [
    {
      id: 1,
      name: "Tokyo Adventure",
      destination: "Tokyo, Japan",
      startDate: "2024-03-15",
      endDate: "2024-03-22",
      stops: 3,
      budget: 2500,
      status: "Planning"
    },
    {
      id: 2,
      name: "European Explorer",
      destination: "Paris, Rome, Barcelona",
      startDate: "2024-05-10",
      endDate: "2024-05-24",
      stops: 5,
      budget: 3200,
      status: "Confirmed"
    }
  ];

  const popularDestinations = [
    { name: "Bali, Indonesia", image: "https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=400&h=300&fit=crop", rating: 4.8 },
    { name: "Santorini, Greece", image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400&h=300&fit=crop", rating: 4.9 },
    { name: "Kyoto, Japan", image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400&h=300&fit=crop", rating: 4.7 },
    { name: "Iceland", image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop", rating: 4.6 }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg p-6">
        <h1>Welcome back, {user.name}!</h1>
        <p className="opacity-90 mt-2">Ready to plan your next adventure?</p>
        <Button 
          onClick={() => onNavigate('create-trip')} 
          className="mt-4 bg-white text-blue-600 hover:bg-gray-100"
        >
          <Plus className="w-4 h-4 mr-2" />
          Plan New Trip
        </Button>
      </div>

      {/* Upcoming Trips */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2>Your Upcoming Trips</h2>
          <Button variant="ghost" onClick={() => onNavigate('my-trips')}>
            View All
          </Button>
        </div>
        
        {upcomingTrips.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {upcomingTrips.map((trip) => (
              <Card key={trip.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => onNavigate('itinerary-view')}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{trip.name}</CardTitle>
                    <Badge variant={trip.status === 'Confirmed' ? 'default' : 'secondary'}>
                      {trip.status}
                    </Badge>
                  </div>
                  <CardDescription className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {trip.destination}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="w-4 h-4" />
                      {trip.startDate} - {trip.endDate}
                    </div>
                    <div className="text-right">
                      <div>{trip.stops} stops</div>
                      <div className="font-medium text-foreground">${trip.budget}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground mb-4">No trips planned yet</p>
              <Button onClick={() => onNavigate('create-trip')}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Trip
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Popular Destinations */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <h2>Popular Destinations</h2>
          <TrendingUp className="w-5 h-5 text-muted-foreground" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {popularDestinations.map((destination, index) => (
            <Card key={index} className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
              <div className="aspect-[4/3] relative">
                <ImageWithFallback
                  src={destination.image}
                  alt={destination.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <CardContent className="p-3">
                <h4 className="text-sm truncate">{destination.name}</h4>
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-xs text-muted-foreground">★</span>
                  <span className="text-xs">{destination.rating}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Budget Highlights */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Budget Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-semibold text-green-600">$5,700</div>
              <div className="text-sm text-muted-foreground">Total Planned</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-blue-600">$1,200</div>
              <div className="text-sm text-muted-foreground">This Month</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-purple-600">3</div>
              <div className="text-sm text-muted-foreground">Active Trips</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}