import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { 
  ArrowLeft, 
  Plane, 
  Clock, 
  Shield, 
  CreditCard, 
  CheckCircle,
  AlertCircle,
  Info
} from 'lucide-react';

interface FlightBookingProps {
  flightData?: any;
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export function FlightBooking({ flightData, onNavigate, onBack }: FlightBookingProps) {
  const [passengerDetails, setPassengerDetails] = useState({
    title: 'Mr',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: ''
  });
  
  const [addOns, setAddOns] = useState({
    mealPreference: '',
    seatSelection: false,
    extraBaggage: false,
    travelInsurance: false
  });

  const [paymentMethod, setPaymentMethod] = useState('card');

  const flight = flightData?.flight || {
    airline: 'IndiGo',
    flightNumber: '6E 473',
    departure: { time: '06:00', airport: 'DEL', city: 'Delhi' },
    arrival: { time: '08:30', airport: 'BOM', city: 'Mumbai' },
    duration: '2h 30m',
    price: 6999,
    class: 'Economy'
  };

  const addOnPrices = {
    mealPreference: 850,
    seatSelection: 1200,
    extraBaggage: 2500,
    travelInsurance: 599
  };

  const calculateTotal = () => {
    let total = flight.price;
    if (addOns.mealPreference) total += addOnPrices.mealPreference;
    if (addOns.seatSelection) total += addOnPrices.seatSelection;
    if (addOns.extraBaggage) total += addOnPrices.extraBaggage;
    if (addOns.travelInsurance) total += addOnPrices.travelInsurance;
    
    const taxes = Math.round(total * 0.12); // 12% taxes
    return { subtotal: total, taxes, total: total + taxes };
  };

  const totals = calculateTotal();

  const handleBooking = () => {
    // Process booking
    onNavigate('booking-confirmation', { 
      flight, 
      passenger: passengerDetails, 
      addOns, 
      total: totals.total 
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Results
        </Button>
        <div>
          <h1>Complete Your Booking</h1>
          <p className="text-muted-foreground">Please review your flight details and enter passenger information</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Booking Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Flight Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plane className="w-5 h-5" />
                Flight Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="font-semibold text-blue-600 text-sm">6E</span>
                  </div>
                  <div>
                    <div className="font-medium">{flight.airline} {flight.flightNumber}</div>
                    <div className="text-sm text-muted-foreground">{flight.class}</div>
                  </div>
                </div>
                <Badge variant="outline">Non-stop</Badge>
              </div>
              
              <div className="flex items-center justify-between mt-4">
                <div className="text-center">
                  <div className="font-semibold">{flight.departure.time}</div>
                  <div className="text-sm text-muted-foreground">{flight.departure.airport}</div>
                  <div className="text-xs text-muted-foreground">{flight.departure.city}</div>
                </div>
                
                <div className="flex-1 px-4">
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <div className="flex-1 border-t border-dashed"></div>
                    <Clock className="w-4 h-4" />
                    <span className="text-xs">{flight.duration}</span>
                    <div className="flex-1 border-t border-dashed"></div>
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="font-semibold">{flight.arrival.time}</div>
                  <div className="text-sm text-muted-foreground">{flight.arrival.airport}</div>
                  <div className="text-xs text-muted-foreground">{flight.arrival.city}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Passenger Details */}
          <Card>
            <CardHeader>
              <CardTitle>Passenger Details</CardTitle>
              <CardDescription>Enter passenger information as per government ID</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <select 
                    className="w-full p-2 border rounded"
                    value={passengerDetails.title}
                    onChange={(e) => setPassengerDetails({...passengerDetails, title: e.target.value})}
                  >
                    <option value="Mr">Mr</option>
                    <option value="Ms">Ms</option>
                    <option value="Mrs">Mrs</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>First Name *</Label>
                  <Input
                    placeholder="First Name"
                    value={passengerDetails.firstName}
                    onChange={(e) => setPassengerDetails({...passengerDetails, firstName: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Last Name *</Label>
                  <Input
                    placeholder="Last Name"
                    value={passengerDetails.lastName}
                    onChange={(e) => setPassengerDetails({...passengerDetails, lastName: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Email Address *</Label>
                  <Input
                    type="email"
                    placeholder="your.email@example.com"
                    value={passengerDetails.email}
                    onChange={(e) => setPassengerDetails({...passengerDetails, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone Number *</Label>
                  <Input
                    placeholder="+91 98765 43210"
                    value={passengerDetails.phone}
                    onChange={(e) => setPassengerDetails({...passengerDetails, phone: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Date of Birth *</Label>
                <Input
                  type="date"
                  value={passengerDetails.dateOfBirth}
                  onChange={(e) => setPassengerDetails({...passengerDetails, dateOfBirth: e.target.value})}
                  className="w-full md:w-auto"
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-blue-900">Important Notes:</p>
                  <ul className="text-blue-800 mt-1 space-y-1">
                    <li>• Name should match your government-issued ID</li>
                    <li>• Ensure all details are correct before proceeding</li>
                    <li>• You will receive booking confirmation via email and SMS</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Add-ons */}
          <Card>
            <CardHeader>
              <CardTitle>Add-ons & Services</CardTitle>
              <CardDescription>Enhance your travel experience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <Checkbox 
                    id="meal"
                    checked={!!addOns.mealPreference}
                    onCheckedChange={(checked) => setAddOns({...addOns, mealPreference: checked ? 'veg' : ''})}
                  />
                  <div>
                    <Label htmlFor="meal" className="font-medium">Meal Preference</Label>
                    <p className="text-sm text-muted-foreground">Pre-book your meal</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">₹{addOnPrices.mealPreference}</div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <Checkbox 
                    id="seat"
                    checked={addOns.seatSelection}
                    onCheckedChange={(checked) => setAddOns({...addOns, seatSelection: checked})}
                  />
                  <div>
                    <Label htmlFor="seat" className="font-medium">Seat Selection</Label>
                    <p className="text-sm text-muted-foreground">Choose your preferred seat</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">₹{addOnPrices.seatSelection}</div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <Checkbox 
                    id="baggage"
                    checked={addOns.extraBaggage}
                    onCheckedChange={(checked) => setAddOns({...addOns, extraBaggage: checked})}
                  />
                  <div>
                    <Label htmlFor="baggage" className="font-medium">Extra Baggage</Label>
                    <p className="text-sm text-muted-foreground">Additional 15kg baggage allowance</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">₹{addOnPrices.extraBaggage}</div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <Checkbox 
                    id="insurance"
                    checked={addOns.travelInsurance}
                    onCheckedChange={(checked) => setAddOns({...addOns, travelInsurance: checked})}
                  />
                  <div>
                    <Label htmlFor="insurance" className="font-medium">Travel Insurance</Label>
                    <p className="text-sm text-muted-foreground">Comprehensive travel protection</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">₹{addOnPrices.travelInsurance}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="card" id="card" />
                  <Label htmlFor="card">Credit/Debit Card</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="netbanking" id="netbanking" />
                  <Label htmlFor="netbanking">Net Banking</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="upi" id="upi" />
                  <Label htmlFor="upi">UPI</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="wallet" id="wallet" />
                  <Label htmlFor="wallet">Digital Wallet</Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>
        </div>

        {/* Booking Summary */}
        <div className="space-y-6">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Booking Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span>Base Fare (1 Passenger)</span>
                <span>₹{flight.price.toLocaleString()}</span>
              </div>
              
              {addOns.mealPreference && (
                <div className="flex justify-between text-sm">
                  <span>Meal Preference</span>
                  <span>₹{addOnPrices.mealPreference}</span>
                </div>
              )}
              
              {addOns.seatSelection && (
                <div className="flex justify-between text-sm">
                  <span>Seat Selection</span>
                  <span>₹{addOnPrices.seatSelection}</span>
                </div>
              )}
              
              {addOns.extraBaggage && (
                <div className="flex justify-between text-sm">
                  <span>Extra Baggage</span>
                  <span>₹{addOnPrices.extraBaggage}</span>
                </div>
              )}
              
              {addOns.travelInsurance && (
                <div className="flex justify-between text-sm">
                  <span>Travel Insurance</span>
                  <span>₹{addOnPrices.travelInsurance}</span>
                </div>
              )}
              
              <Separator />
              
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{totals.subtotal.toLocaleString()}</span>
              </div>
              
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Taxes & Fees</span>
                <span>₹{totals.taxes.toLocaleString()}</span>
              </div>
              
              <Separator />
              
              <div className="flex justify-between font-semibold text-lg">
                <span>Total Amount</span>
                <span className="text-green-600">₹{totals.total.toLocaleString()}</span>
              </div>
              
              <Button onClick={handleBooking} className="w-full" size="lg">
                Proceed to Payment
              </Button>
              
              <div className="text-xs text-muted-foreground text-center">
                <Shield className="w-4 h-4 inline mr-1" />
                Secure Payment • SSL Encrypted
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}