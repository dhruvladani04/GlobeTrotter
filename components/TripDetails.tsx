import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  ArrowLeft,
  MapPin, 
  Calendar, 
  Clock,
  Users,
  Plane,
  Hotel,
  Utensils,
  Camera,
  Download,
  Phone,
  Mail,
  CheckCircle,
  AlertCircle,
  FileText,
  Share2
} from 'lucide-react';
import { apiCall } from '../utils/supabase/client';

interface TripDetailsProps {
  tripData: any;
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export function TripDetails({ tripData, onNavigate, onBack }: TripDetailsProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [packageDetails, setPackageDetails] = useState<any>(null);

  useEffect(() => {
    loadPackageDetails();
  }, [tripData]);

  const loadPackageDetails = async () => {
    try {
      setLoading(true);
      // Try to load detailed package information
      const packageId = tripData.packageId || tripData.id || '1';
      console.log('Loading package details for ID:', packageId);
      
      const response = await apiCall(`/packages/${packageId}`, {}, false);
      if (response.package) {
        setPackageDetails(response.package);
      } else {
        throw new Error('No package data received');
      }
    } catch (err) {
      console.error('Failed to load package details:', err);
      // Use trip data as fallback with sensible defaults
      const fallbackPackage = {
        ...tripData,
        description: tripData.description || 'Experience an amazing journey with carefully planned activities and comfortable accommodations.',
        inclusions: tripData.inclusions || ['hotels', 'meals', 'transfers', 'sightseeing'],
        highlights: tripData.highlights || ['Scenic Views', 'Cultural Experiences', 'Local Cuisine'],
        itinerary: tripData.itinerary || `Day 1: Arrival and welcome\nDay 2-3: Exploration and activities\nDay 4: Departure`
      };
      setPackageDetails(fallbackPackage);
    } finally {
      setLoading(false);
    }
  };

  const generatePDF = async () => {
    try {
      setLoading(true);
      
      // Dynamic import for jsPDF to avoid build issues
      const { jsPDF } = await import('jspdf');
      
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const margin = 20;
      let yPosition = 30;

      // Header
      doc.setFontSize(20);
      doc.setTextColor(0, 0, 0);
      doc.text('Trip Itinerary & Booking Details', margin, yPosition);
      
      yPosition += 20;
      doc.setFontSize(12);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, margin, yPosition);
      
      yPosition += 20;

      // Trip Basic Info
      doc.setFontSize(16);
      doc.setTextColor(0, 0, 0);
      doc.text('Trip Information', margin, yPosition);
      yPosition += 15;

      doc.setFontSize(12);
      const tripInfo = [
        `Trip Name: ${tripData.name}`,
        `Destination: ${tripData.destination}`,
        `Duration: ${tripData.duration}`,
        `Travel Dates: ${tripData.dates}`,
        `Booking ID: ${tripData.bookingId}`,
        `Status: ${tripData.status}`,
        `Total Amount: ₹${tripData.price?.toLocaleString() || 'N/A'}`
      ];

      tripInfo.forEach(info => {
        doc.text(info, margin, yPosition);
        yPosition += 8;
      });

      yPosition += 10;

      // Package Details
      if (packageDetails) {
        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text('Package Description', margin, yPosition);
        yPosition += 15;

        doc.setFontSize(12);
        if (packageDetails.description) {
          const splitDescription = doc.splitTextToSize(packageDetails.description, pageWidth - 2 * margin);
          doc.text(splitDescription, margin, yPosition);
          yPosition += splitDescription.length * 6;
        }

        yPosition += 10;

        // Inclusions
        if (packageDetails.inclusions && packageDetails.inclusions.length > 0) {
          doc.setFontSize(14);
          doc.text('Package Inclusions:', margin, yPosition);
          yPosition += 10;

          doc.setFontSize(12);
          packageDetails.inclusions.forEach((inclusion: string) => {
            doc.text(`• ${inclusion.charAt(0).toUpperCase() + inclusion.slice(1)}`, margin + 5, yPosition);
            yPosition += 6;
          });
          yPosition += 10;
        }

        // Highlights
        if (packageDetails.highlights && packageDetails.highlights.length > 0) {
          doc.setFontSize(14);
          doc.text('Trip Highlights:', margin, yPosition);
          yPosition += 10;

          doc.setFontSize(12);
          packageDetails.highlights.forEach((highlight: string) => {
            const splitHighlight = doc.splitTextToSize(`• ${highlight}`, pageWidth - 2 * margin - 5);
            doc.text(splitHighlight, margin + 5, yPosition);
            yPosition += splitHighlight.length * 6;
          });
          yPosition += 10;
        }

        // Itinerary
        if (packageDetails.itinerary) {
          // Add new page if needed
          if (yPosition > 250) {
            doc.addPage();
            yPosition = 30;
          }

          doc.setFontSize(16);
          doc.setTextColor(0, 0, 0);
          doc.text('Detailed Itinerary', margin, yPosition);
          yPosition += 15;

          doc.setFontSize(12);
          const itineraryLines = packageDetails.itinerary.split('\n').filter((line: string) => line.trim());
          
          itineraryLines.forEach((line: string) => {
            if (yPosition > 270) {
              doc.addPage();
              yPosition = 30;
            }
            
            if (line.startsWith('Day ')) {
              doc.setFontSize(14);
              doc.setTextColor(0, 50, 100);
              doc.text(line, margin, yPosition);
              yPosition += 10;
              doc.setFontSize(12);
              doc.setTextColor(0, 0, 0);
            } else {
              const splitLine = doc.splitTextToSize(line, pageWidth - 2 * margin);
              doc.text(splitLine, margin + 5, yPosition);
              yPosition += splitLine.length * 6 + 2;
            }
          });
        }
      }

      // Add new page for contact info
      doc.addPage();
      yPosition = 30;

      // Contact Information
      doc.setFontSize(16);
      doc.setTextColor(0, 0, 0);
      doc.text('Contact Information', margin, yPosition);
      yPosition += 15;

      doc.setFontSize(12);
      const contactInfo = [
        'For any queries or assistance:',
        '',
        'HolidayHub Travel Support',
        'Phone: +91 9876543210',
        'Email: support@holidayhub.com',
        'Website: www.holidayhub.com',
        '',
        'Emergency Contact: +91 9876543211',
        '24/7 Travel Assistance Available'
      ];

      contactInfo.forEach(info => {
        if (info === '') {
          yPosition += 4;
        } else {
          doc.text(info, margin, yPosition);
          yPosition += 8;
        }
      });

      // Footer
      yPosition = doc.internal.pageSize.height - 30;
      doc.setFontSize(10);
      doc.setTextColor(150, 150, 150);
      doc.text('Thank you for choosing HolidayHub for your travel needs!', margin, yPosition);

      // Save the PDF
      doc.save(`${tripData.name.replace(/[^a-z0-9]/gi, '_')}_itinerary.pdf`);
      
    } catch (err) {
      console.error('Failed to generate PDF:', err);
      setError('Failed to generate PDF. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) {
      return;
    }

    try {
      setLoading(true);
      await apiCall(`/user/bookings/${tripData.bookingId}/cancel`, {
        method: 'POST'
      }, true);
      
      // Navigate back to my trips with success message
      onBack();
    } catch (err) {
      console.error('Failed to cancel booking:', err);
      setError('Failed to cancel booking. Please contact support.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'booked': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const canCancelBooking = () => {
    const status = tripData.status?.toLowerCase();
    return status === 'booked' || status === 'confirmed';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to My Trips
        </Button>
        <div>
          <h1>Trip Details</h1>
          <p className="text-muted-foreground">Comprehensive information about your booking</p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Trip Overview */}
      <Card>
        <CardContent className="p-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
            <div className="relative aspect-[4/3] lg:aspect-[4/4]">
              <ImageWithFallback
                src={tripData.image}
                alt={tripData.name}
                className="w-full h-full object-cover rounded-l-lg"
              />
              <Badge className={`absolute top-4 left-4 ${getStatusColor(tripData.status)}`}>
                {tripData.status}
              </Badge>
            </div>
            
            <div className="lg:col-span-2 p-6">
              <div className="space-y-4">
                <div>
                  <h2 className="text-2xl font-semibold mb-2">{tripData.name}</h2>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-5 h-5" />
                    <span className="text-lg">{tripData.destination}</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    <div>
                      <div className="font-medium">Travel Dates</div>
                      <div className="text-muted-foreground">{tripData.dates}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    <div>
                      <div className="font-medium">Duration</div>
                      <div className="text-muted-foreground">{tripData.duration}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    <div>
                      <div className="font-medium">Booking ID</div>
                      <code className="bg-muted px-2 py-1 rounded text-xs">{tripData.bookingId}</code>
                    </div>
                  </div>
                </div>

                {tripData.price && (
                  <div className="border-t pt-4">
                    <div className="text-2xl font-semibold text-green-600">
                      ₹{tripData.price.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Amount Paid</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Manage your booking and download documents</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              onClick={generatePDF}
              disabled={loading}
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {loading ? 'Generating...' : 'Download PDF'}
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <Share2 className="w-4 h-4" />
              Share Trip
            </Button>
            {canCancelBooking() && (
              <Button 
                variant="destructive" 
                onClick={handleCancelBooking}
                disabled={loading}
                className="flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4" />
                Cancel Booking
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Package Details */}
      {packageDetails && (
        <>
          {packageDetails.description && (
            <Card>
              <CardHeader>
                <CardTitle>About This Package</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {packageDetails.description}
                </p>
              </CardContent>
            </Card>
          )}

          {packageDetails.inclusions && packageDetails.inclusions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Package Inclusions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {packageDetails.inclusions.map((inclusion: string, index: number) => (
                    <div key={index} className="flex items-center gap-2">
                      {inclusion === 'flights' && <Plane className="w-4 h-4 text-primary" />}
                      {inclusion === 'hotels' && <Hotel className="w-4 h-4 text-primary" />}
                      {['meals', 'breakfast', 'lunch', 'dinner'].includes(inclusion) && <Utensils className="w-4 h-4 text-primary" />}
                      {inclusion === 'sightseeing' && <Camera className="w-4 h-4 text-primary" />}
                      {!['flights', 'hotels', 'meals', 'breakfast', 'lunch', 'dinner', 'sightseeing'].includes(inclusion) && <CheckCircle className="w-4 h-4 text-primary" />}
                      <span className="capitalize">{inclusion}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {packageDetails.highlights && packageDetails.highlights.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Trip Highlights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {packageDetails.highlights.map((highlight: string, index: number) => (
                    <div key={index} className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                      <span>{highlight}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {packageDetails.itinerary && (
            <Card>
              <CardHeader>
                <CardTitle>Detailed Itinerary</CardTitle>
                <CardDescription>Day-by-day breakdown of your trip</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {packageDetails.itinerary.split('\n').filter((line: string) => line.trim()).map((line: string, index: number) => (
                    <div key={index}>
                      {line.startsWith('Day ') ? (
                        <h4 className="font-semibold text-primary mb-2">{line}</h4>
                      ) : (
                        <p className="text-muted-foreground ml-4">{line}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Support Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="w-5 h-5" />
            Need Assistance?
          </CardTitle>
          <CardDescription>
            Our travel experts are available 24/7 to help you
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary" />
                <span className="font-medium">Call Support</span>
              </div>
              <p className="text-sm text-muted-foreground">+91 9876543210</p>
              <p className="text-xs text-muted-foreground">Available 24/7</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary" />
                <span className="font-medium">Email Support</span>
              </div>
              <p className="text-sm text-muted-foreground">support@holidayhub.com</p>
              <p className="text-xs text-muted-foreground">Response within 4 hours</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}