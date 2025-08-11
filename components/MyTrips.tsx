import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  MapPin, 
  Calendar, 
  Clock,
  Star,
  Package,
  FileText,
  Phone,
  Download,
  Share2
} from 'lucide-react';
import { dummyUserBookings, pastTrips } from '../data/bookings';
import { apiCall } from '../utils/supabase/client';

interface MyTripsProps {
  onNavigate: (screen: string, data?: any) => void;
}

export function MyTrips({ onNavigate }: MyTripsProps) {
  const [activeTab, setActiveTab] = useState('upcoming');
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      setLoading(true);
      const response = await apiCall('/user/bookings', {}, true);
      setBookings(response.bookings || []);
    } catch (err) {
      console.error('Failed to load bookings:', err);
      // If authentication error, redirect to login
      if (err instanceof Error && (err.message.includes('Authentication required') || err.message.includes('Session expired'))) {
        onNavigate('login');
        return;
      }
      // Fallback to dummy data for demo purposes
      setBookings(dummyUserBookings);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (booking: any) => {
    // Navigate to booking details
    console.log('View details for:', booking);
  };

  const handleCancelBooking = (bookingId: string) => {
    // Handle booking cancellation
    console.log('Cancel booking:', bookingId);
  };

  const handleDownloadTicket = (bookingId: string) => {
    // Handle ticket download
    console.log('Download ticket:', bookingId);
  };

  const handleShare = (trip: any) => {
    // Handle sharing
    console.log('Share trip:', trip);
  };

  const upcomingTrips = bookings.filter(booking => 
    booking.status === 'Booked' || booking.status === 'Confirmed'
  );

  const currentTrips = bookings.filter(booking => 
    booking.status === 'Pending'
  );

  const completedTrips = [...bookings.filter(booking => 
    booking.status === 'Completed'
  ), ...pastTrips];

  return (
    <div className="space-y-6">
      <div>
        <h1>My Trips & Bookings</h1>
        <p className="text-muted-foreground">Manage your travel bookings and trip history</p>
        {loading && <p className="text-sm text-muted-foreground">Loading your bookings...</p>}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="upcoming">Upcoming ({upcomingTrips.length})</TabsTrigger>
          <TabsTrigger value="current">Current ({currentTrips.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({completedTrips.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2>Upcoming Trips ({upcomingTrips.length})</h2>
            <Button onClick={() => onNavigate('dashboard')}>Book New Trip</Button>
          </div>
          
          {upcomingTrips.length > 0 ? (
            <div className="space-y-4">
              {upcomingTrips.map((booking) => (
                <Card key={booking.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-0">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-0">
                      <div className="relative aspect-[4/3] lg:aspect-[4/4]">
                        <ImageWithFallback
                          src={booking.image}
                          alt={booking.name}
                          className="w-full h-full object-cover rounded-l-lg"
                        />
                        <Badge 
                          variant={booking.status === 'Confirmed' ? 'default' : 'secondary'}
                          className="absolute top-2 left-2"
                        >
                          {booking.status}
                        </Badge>
                      </div>
                      
                      <div className="lg:col-span-2 p-6">
                        <div className="space-y-3">
                          <div>
                            <h3 className="text-lg font-semibold">{booking.name}</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <MapPin className="w-4 h-4" />
                              <span>{booking.destination}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              <span>{booking.dates}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>{booking.duration}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-muted-foreground">Booking ID:</span>
                            <code className="bg-muted px-2 py-1 rounded text-xs">{booking.bookingId}</code>
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-6 border-l bg-muted/20">
                        <div className="space-y-4">
                          <div className="text-center">
                            <div className="text-2xl font-semibold text-green-600">₹{booking.price.toLocaleString()}</div>
                            <div className="text-xs text-muted-foreground">Total Amount</div>
                          </div>
                          
                          <div className="space-y-2">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="w-full"
                              onClick={() => handleViewDetails(booking)}
                            >
                              <FileText className="w-4 h-4 mr-2" />
                              View Details
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="w-full"
                              onClick={() => handleDownloadTicket(booking.bookingId)}
                            >
                              <Download className="w-4 h-4 mr-2" />
                              Download Voucher
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="w-full text-red-600 hover:text-red-700"
                              onClick={() => handleCancelBooking(booking.bookingId)}
                            >
                              Cancel Booking
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium mb-2">No upcoming trips</h3>
                <p className="text-muted-foreground mb-6">Start planning your next adventure!</p>
                <Button onClick={() => onNavigate('dashboard')}>Explore Packages</Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="current" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2>Current Trips ({currentTrips.length})</h2>
          </div>
          
          {currentTrips.length > 0 ? (
            <div className="space-y-4">
              {currentTrips.map((booking) => (
                <Card key={booking.id} className="hover:shadow-md transition-shadow border-blue-200 bg-blue-50">
                  <CardContent className="p-0">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-0">
                      <div className="relative aspect-[4/3] lg:aspect-[4/4]">
                        <ImageWithFallback
                          src={booking.image}
                          alt={booking.name}
                          className="w-full h-full object-cover rounded-l-lg"
                        />
                        <Badge variant="default" className="absolute top-2 left-2 bg-blue-600">
                          Active Trip
                        </Badge>
                      </div>
                      
                      <div className="lg:col-span-2 p-6">
                        <div className="space-y-3">
                          <div>
                            <h3 className="text-lg font-semibold">{booking.name}</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <MapPin className="w-4 h-4" />
                              <span>{booking.destination}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              <span>{booking.dates}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>{booking.duration}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-muted-foreground">Booking ID:</span>
                            <code className="bg-white px-2 py-1 rounded text-xs">{booking.bookingId}</code>
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-6 border-l bg-white/50">
                        <div className="space-y-4">
                          <div className="text-center">
                            <div className="text-lg font-semibold text-green-600">₹{booking.price.toLocaleString()}</div>
                            <div className="text-xs text-muted-foreground">Total Paid</div>
                          </div>
                          
                          <div className="space-y-2">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="w-full"
                              onClick={() => handleViewDetails(booking)}
                            >
                              <FileText className="w-4 h-4 mr-2" />
                              Trip Details
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="w-full"
                              onClick={() => handleShare(booking)}
                            >
                              <Share2 className="w-4 h-4 mr-2" />
                              Share Updates
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Clock className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium mb-2">No current trips</h3>
                <p className="text-muted-foreground">Your active trips will appear here when you're traveling</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="past" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2>Past Trips ({completedTrips.length})</h2>
          </div>
          
          {completedTrips.length > 0 ? (
            <div className="space-y-4">
              {completedTrips.map((trip) => (
                <Card key={trip.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-0">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-0">
                      <div className="relative aspect-[4/3] lg:aspect-[4/4]">
                        <ImageWithFallback
                          src={trip.image}
                          alt={trip.name}
                          className="w-full h-full object-cover rounded-l-lg"
                        />
                        <Badge variant="outline" className="absolute top-2 left-2">
                          Completed
                        </Badge>
                      </div>
                      
                      <div className="lg:col-span-2 p-6">
                        <div className="space-y-3">
                          <div>
                            <h3 className="text-lg font-semibold">{trip.name}</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <MapPin className="w-4 h-4" />
                              <span>{trip.destination}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              <span>{trip.dates}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>{trip.duration}</span>
                            </div>
                          </div>
                          
                          {trip.rating && (
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">Your rating:</span>
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                <span className="text-sm font-medium">{trip.rating}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="p-6 border-l bg-muted/20">
                        <div className="space-y-4">
                          {trip.price && (
                            <div className="text-center">
                              <div className="text-lg font-semibold text-muted-foreground">₹{trip.price.toLocaleString()}</div>
                              <div className="text-xs text-muted-foreground">Amount Paid</div>
                            </div>
                          )}
                          
                          <div className="space-y-2">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="w-full"
                              onClick={() => handleViewDetails(trip)}
                            >
                              <FileText className="w-4 h-4 mr-2" />
                              Show Details
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="w-full"
                              onClick={() => handleShare(trip)}
                            >
                              <Share2 className="w-4 h-4 mr-2" />
                              Share
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Star className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium mb-2">No past trips</h3>
                <p className="text-muted-foreground">Your completed trips will appear here</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="w-5 h-5" />
            Need Help?
          </CardTitle>
          <CardDescription>
            Our travel experts are here to assist you 24/7
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="justify-start">
              <Phone className="w-4 h-4 mr-2" />
              Call Support
            </Button>
            <Button variant="outline" className="justify-start">
              Modify Booking
            </Button>
            <Button variant="outline" className="justify-start">
              Travel Insurance
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}