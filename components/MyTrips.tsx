import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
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
  Share2,
  AlertCircle,
  CheckCircle,
  Loader2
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
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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
    // Navigate to trip details screen
    onNavigate('trip-details', booking);
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) {
      return;
    }

    try {
      setActionLoading(bookingId);
      setError('');
      
      await apiCall(`/user/bookings/${bookingId}/cancel`, {
        method: 'POST'
      }, true);

      // Update local state
      setBookings(prev => 
        prev.map(booking => 
          booking.bookingId === bookingId 
            ? { ...booking, status: 'Cancelled' }
            : booking
        )
      );

      setSuccess('Booking cancelled successfully. Refund will be processed within 5-7 business days.');
    } catch (err) {
      console.error('Failed to cancel booking:', err);
      setError('Failed to cancel booking. Please contact support or try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const generatePDF = async (booking: any) => {
    try {
      setActionLoading(booking.bookingId);
      
      // Dynamic import for jsPDF to avoid build issues
      const { jsPDF } = await import('jspdf');
      
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const margin = 20;
      let yPosition = 30;

      // Header
      doc.setFontSize(20);
      doc.setTextColor(0, 0, 0);
      doc.text('Travel Voucher', margin, yPosition);
      
      yPosition += 15;
      doc.setFontSize(12);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, margin, yPosition);
      
      yPosition += 25;

      // Booking Info
      doc.setFontSize(16);
      doc.setTextColor(0, 0, 0);
      doc.text('Booking Information', margin, yPosition);
      yPosition += 15;

      doc.setFontSize(12);
      const bookingInfo = [
        `Package Name: ${booking.name}`,
        `Destination: ${booking.destination}`,
        `Duration: ${booking.duration}`,
        `Travel Dates: ${booking.dates}`,
        `Booking ID: ${booking.bookingId}`,
        `Status: ${booking.status}`,
        `Total Amount: ₹${booking.price?.toLocaleString() || 'N/A'}`
      ];

      bookingInfo.forEach(info => {
        doc.text(info, margin, yPosition);
        yPosition += 8;
      });

      yPosition += 20;

      // Important Instructions
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('Important Instructions:', margin, yPosition);
      yPosition += 15;

      doc.setFontSize(11);
      const instructions = [
        '• Please carry a printed copy of this voucher during your travel',
        '• Ensure all travel documents (passport, visa) are valid',
        '• Report to the designated meeting point 30 minutes before departure',
        '• Contact our support team for any assistance: +91 9876543210',
        '• Emergency contact available 24/7',
        '• Check weather conditions before travel',
        '• Carry necessary medications and first-aid supplies'
      ];

      instructions.forEach(instruction => {
        const splitText = doc.splitTextToSize(instruction, pageWidth - 2 * margin);
        doc.text(splitText, margin, yPosition);
        yPosition += splitText.length * 6 + 2;
      });

      yPosition += 20;

      // Contact Information
      doc.setFontSize(14);
      doc.text('Contact Information:', margin, yPosition);
      yPosition += 15;

      doc.setFontSize(11);
      const contactInfo = [
        'HolidayHub Travel Support',
        'Phone: +91 9876543210',
        'Email: support@holidayhub.com',
        'Website: www.holidayhub.com',
        '',
        'Emergency Hotline: +91 9876543211'
      ];

      contactInfo.forEach(info => {
        if (info === '') {
          yPosition += 4;
        } else {
          doc.text(info, margin, yPosition);
          yPosition += 6;
        }
      });

      // Footer
      yPosition = doc.internal.pageSize.height - 30;
      doc.setFontSize(10);
      doc.setTextColor(150, 150, 150);
      doc.text('Thank you for choosing HolidayHub. Have a safe and memorable trip!', margin, yPosition);

      // Save the PDF
      doc.save(`${booking.name.replace(/[^a-z0-9]/gi, '_')}_voucher.pdf`);
      
      setSuccess('Travel voucher downloaded successfully!');
    } catch (err) {
      console.error('Failed to generate PDF:', err);
      setError('Failed to download voucher. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDownloadTicket = (booking: any) => {
    generatePDF(booking);
  };

  const handleShare = async (trip: any) => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: trip.name,
          text: `Check out my amazing trip to ${trip.destination}!`,
          url: window.location.href
        });
      } else {
        // Fallback for browsers that don't support Web Share API
        const shareText = `Just booked an amazing trip: ${trip.name} to ${trip.destination}! 🌍✈️`;
        await navigator.clipboard.writeText(shareText);
        setSuccess('Trip details copied to clipboard!');
      }
    } catch (err) {
      console.error('Failed to share:', err);
      setError('Failed to share trip details.');
    }
  };

  // Clear success/error messages after 5 seconds
  useEffect(() => {
    if (success || error) {
      const timer = setTimeout(() => {
        setSuccess('');
        setError('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [success, error]);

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

      {/* Success/Error Messages */}
      {success && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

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
                              onClick={() => handleDownloadTicket(booking)}
                              disabled={actionLoading === booking.bookingId}
                            >
                              {actionLoading === booking.bookingId ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              ) : (
                                <Download className="w-4 h-4 mr-2" />
                              )}
                              Download Voucher
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="w-full text-red-600 hover:text-red-700"
                              onClick={() => handleCancelBooking(booking.bookingId)}
                              disabled={actionLoading === booking.bookingId}
                            >
                              {actionLoading === booking.bookingId ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              ) : (
                                'Cancel Booking'
                              )}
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