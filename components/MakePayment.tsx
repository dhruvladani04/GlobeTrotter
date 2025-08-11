import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  CreditCard, 
  MapPin, 
  Calendar, 
  Users, 
  Clock,
  CheckCircle,
  ArrowLeft
} from 'lucide-react';
import { apiCall } from '../utils/supabase/client';

interface MakePaymentProps {
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
  data?: any;
}

export function MakePayment({ onNavigate, onBack, data }: MakePaymentProps) {
  const [processing, setProcessing] = useState(false);
  
  const packageData = data?.destination || data?.package || {
    name: 'Selected Package',
    destination: 'Amazing Destination',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=300&fit=crop',
    price: '₹25,999',
    duration: '4D/3N',
    rating: 4.5
  };

  const handleSimulatePayment = async () => {
    setProcessing(true);

    try {
      // Create a booking in the backend
      const bookingData = {
        name: packageData.name,
        destination: packageData.destination || packageData.name,
        dates: `${new Date().toLocaleDateString()} - ${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}`,
        duration: packageData.duration,
        price: parseInt(packageData.price?.replace(/[₹,]/g, '') || '25999'),
        image: packageData.image,
        package_data: packageData
      };

      await apiCall('/bookings', {
        method: 'POST',
        body: JSON.stringify(bookingData)
      }, true);

      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Navigate to my trips with success message
      onNavigate('my-trips');
    } catch (err) {
      console.error('Booking creation failed:', err);
      // If authentication error, redirect to login
      if (err instanceof Error && (err.message.includes('Authentication required') || err.message.includes('Session expired'))) {
        onNavigate('login');
        return;
      }
      // Still navigate to my trips for demo purposes
      onNavigate('my-trips');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div>
          <h1>Payment Gateway</h1>
          <p className="text-muted-foreground">Complete your booking payment</p>
        </div>
      </div>

      {/* Payment Placeholder */}
      <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-2 border-dashed border-orange-200">
        <CardContent className="text-center py-16">
          <div className="space-y-6">
            <div className="text-8xl mb-6">💳</div>
            <h2 className="text-3xl font-semibold text-orange-900">Payment Gateway</h2>
            <p className="text-orange-700 max-w-lg mx-auto text-lg">
              This is a demo application. In a real implementation, this would integrate with 
              payment gateways like Razorpay, Stripe, or PayPal for secure transactions.
            </p>
            
            {/* Package Summary */}
            <Card className="max-w-md mx-auto bg-white">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <div className="w-20 h-16 flex-shrink-0">
                    <ImageWithFallback
                      src={packageData.image}
                      alt={packageData.name}
                      className="w-full h-full object-cover rounded"
                    />
                  </div>
                  <div className="flex-1 text-left">
                    <h4 className="font-semibold">{packageData.name}</h4>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="w-3 h-3" />
                      <span>{packageData.destination}</span>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm">{packageData.duration}</span>
                      <span className="font-semibold text-green-600">{packageData.price}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-center gap-4 pt-6">
              <Button variant="outline" disabled>
                <CreditCard className="w-4 h-4 mr-2" />
                Credit/Debit Card
              </Button>
              <Button variant="outline" disabled>
                <CheckCircle className="w-4 h-4 mr-2" />
                UPI Payment
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Demo Actions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="text-center py-8">
          <h3 className="font-medium mb-4">For Demo Purposes</h3>
          <div className="flex justify-center gap-4">
            <Button 
              onClick={handleSimulatePayment}
              disabled={processing}
            >
              {processing ? 'Processing Payment...' : 'Simulate Successful Payment'}
            </Button>
            <Button variant="outline" onClick={() => onNavigate('destinations')}>
              Continue Browsing
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}