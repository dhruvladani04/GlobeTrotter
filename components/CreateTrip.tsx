import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Plus, MapPin, Calendar, Users, Plane } from 'lucide-react';

interface CreateTripProps {
  onNavigate: (screen: string, data?: any) => void;
}

export function CreateTrip({ onNavigate }: CreateTripProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center py-8">
        <div className="mx-auto w-20 h-20 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center mb-6">
          <Plus className="w-10 h-10 text-white" />
        </div>
        <h1 className="mb-4">Create Your Custom Trip</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Design your perfect vacation with our trip builder tool.
        </p>
      </div>

      {/* Coming Soon Banner */}
      <Card className="bg-gradient-to-br from-green-50 to-blue-50 border-2 border-dashed border-green-200">
        <CardContent className="text-center py-16">
          <div className="space-y-6">
            <div className="text-8xl mb-6">🚧</div>
            <h2 className="text-3xl font-semibold text-green-900">Coming Soon!</h2>
            <p className="text-green-700 max-w-lg mx-auto text-lg">
              We're building an amazing trip customization tool where you can create personalized itineraries, 
              select your preferred hotels, activities, and transportation options.
            </p>
            <div className="flex justify-center gap-4 pt-6">
              <Button variant="outline" disabled>
                <MapPin className="w-4 h-4 mr-2" />
                Select Destinations
              </Button>
              <Button variant="outline" disabled>
                <Calendar className="w-4 h-4 mr-2" />
                Plan Itinerary
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Preview Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="opacity-50">
          <CardContent className="text-center p-6">
            <MapPin className="w-12 h-12 mx-auto mb-4 text-blue-600" />
            <h3 className="font-semibold mb-2">Choose Destinations</h3>
            <p className="text-sm text-muted-foreground">
              Select multiple cities and create your perfect route
            </p>
          </CardContent>
        </Card>

        <Card className="opacity-50">
          <CardContent className="text-center p-6">
            <Calendar className="w-12 h-12 mx-auto mb-4 text-green-600" />
            <h3 className="font-semibold mb-2">Plan Schedule</h3>
            <p className="text-sm text-muted-foreground">
              Customize your daily itinerary and activities
            </p>
          </CardContent>
        </Card>

        <Card className="opacity-50">
          <CardContent className="text-center p-6">
            <Users className="w-12 h-12 mx-auto mb-4 text-purple-600" />
            <h3 className="font-semibold mb-2">Group Settings</h3>
            <p className="text-sm text-muted-foreground">
              Configure preferences for your travel group
            </p>
          </CardContent>
        </Card>

        <Card className="opacity-50">
          <CardContent className="text-center p-6">
            <Plane className="w-12 h-12 mx-auto mb-4 text-orange-600" />
            <h3 className="font-semibold mb-2">Book Everything</h3>
            <p className="text-sm text-muted-foreground">
              Complete booking with flights, hotels & activities
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Back to Destinations */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="text-center py-8">
          <h3 className="font-medium mb-4">Meanwhile, explore our curated packages</h3>
          <div className="flex justify-center gap-4">
            <Button onClick={() => onNavigate('destinations')}>
              Browse Destinations
            </Button>
            <Button variant="outline" onClick={() => onNavigate('dashboard')}>
              Holiday Packages
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}