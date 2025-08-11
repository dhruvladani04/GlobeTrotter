import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { Plus, MapPin, Calendar, Clock, DollarSign, GripVertical, X, ArrowLeft } from 'lucide-react';

interface ItineraryBuilderProps {
  onNavigate: (screen: string) => void;
  onBack: () => void;
}

interface TripStop {
  id: number;
  city: string;
  country: string;
  startDate: string;
  endDate: string;
  activities: Activity[];
  notes: string;
}

interface Activity {
  id: number;
  name: string;
  type: string;
  duration: number;
  cost: number;
  time: string;
  description: string;
}

export function ItineraryBuilder({ onNavigate, onBack }: ItineraryBuilderProps) {
  const [tripStops, setTripStops] = useState<TripStop[]>([
    {
      id: 1,
      city: "Tokyo",
      country: "Japan",
      startDate: "2024-03-15",
      endDate: "2024-03-18",
      activities: [
        {
          id: 1,
          name: "Visit Senso-ji Temple",
          type: "Sightseeing",
          duration: 2,
          cost: 0,
          time: "09:00",
          description: "Historic Buddhist temple in Asakusa"
        },
        {
          id: 2,
          name: "Tsukiji Outer Market Food Tour",
          type: "Food",
          duration: 3,
          cost: 45,
          time: "11:30",
          description: "Sample fresh seafood and local delicacies"
        }
      ],
      notes: "Focus on traditional culture and food experiences"
    }
  ]);

  const [showAddStop, setShowAddStop] = useState(false);
  const [newStopCity, setNewStopCity] = useState('');
  const [newStopCountry, setNewStopCountry] = useState('');
  const [newStopStartDate, setNewStopStartDate] = useState('');
  const [newStopEndDate, setNewStopEndDate] = useState('');

  const addTripStop = () => {
    if (newStopCity && newStopCountry && newStopStartDate && newStopEndDate) {
      const newStop: TripStop = {
        id: Date.now(),
        city: newStopCity,
        country: newStopCountry,
        startDate: newStopStartDate,
        endDate: newStopEndDate,
        activities: [],
        notes: ''
      };
      setTripStops([...tripStops, newStop]);
      setNewStopCity('');
      setNewStopCountry('');
      setNewStopStartDate('');
      setNewStopEndDate('');
      setShowAddStop(false);
    }
  };

  const removeStop = (stopId: number) => {
    setTripStops(tripStops.filter(stop => stop.id !== stopId));
  };

  const updateStopNotes = (stopId: number, notes: string) => {
    setTripStops(tripStops.map(stop => 
      stop.id === stopId ? { ...stop, notes } : stop
    ));
  };

  const getDaysDifference = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const getTotalBudget = () => {
    return tripStops.reduce((total, stop) => 
      total + stop.activities.reduce((stopTotal, activity) => stopTotal + activity.cost, 0), 0
    );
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
            <h1>Build Your Itinerary</h1>
            <p className="text-muted-foreground">Add cities, dates, and activities for your trip</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => onNavigate('city-search')}>
            <MapPin className="w-4 h-4 mr-2" />
            Find Cities
          </Button>
          <Button onClick={() => onNavigate('itinerary-view')}>
            Preview Itinerary
          </Button>
        </div>
      </div>

      {/* Trip Overview */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-semibold text-blue-600">{tripStops.length}</div>
              <div className="text-sm text-muted-foreground">Cities</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-green-600">
                {tripStops.reduce((total, stop) => total + getDaysDifference(stop.startDate, stop.endDate), 0)}
              </div>
              <div className="text-sm text-muted-foreground">Total Days</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-purple-600">
                {tripStops.reduce((total, stop) => total + stop.activities.length, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Activities</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-orange-600">${getTotalBudget()}</div>
              <div className="text-sm text-muted-foreground">Estimated Cost</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trip Stops */}
      <div className="space-y-4">
        {tripStops.map((stop, index) => (
          <Card key={stop.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <GripVertical className="w-4 h-4 text-muted-foreground" />
                    <Badge variant="outline">Stop {index + 1}</Badge>
                  </div>
                  <div>
                    <CardTitle className="text-lg">{stop.city}, {stop.country}</CardTitle>
                    <CardDescription className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {stop.startDate} - {stop.endDate}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {getDaysDifference(stop.startDate, stop.endDate)} days
                      </span>
                    </CardDescription>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => removeStop(stop.id)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Activities */}
              {stop.activities.length > 0 && (
                <div className="space-y-2">
                  <h4>Activities</h4>
                  <div className="space-y-2">
                    {stop.activities.map((activity) => (
                      <div key={activity.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{activity.name}</span>
                            <Badge variant="secondary" className="text-xs">{activity.type}</Badge>
                          </div>
                          <div className="text-sm text-muted-foreground flex items-center gap-4 mt-1">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {activity.time} ({activity.duration}h)
                            </span>
                            <span className="flex items-center gap-1">
                              <DollarSign className="w-3 h-3" />
                              ${activity.cost}
                            </span>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm">
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Add Activity Button */}
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onNavigate('activity-search')}
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Activity to {stop.city}
              </Button>

              {/* Notes */}
              <div className="space-y-2">
                <Label>Notes for {stop.city}</Label>
                <Textarea
                  placeholder="Add notes, reminders, or special plans for this stop..."
                  value={stop.notes}
                  onChange={(e) => updateStopNotes(stop.id, e.target.value)}
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Add Stop Section */}
        {showAddStop ? (
          <Card>
            <CardHeader>
              <CardTitle>Add New Stop</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>City</Label>
                  <Input
                    placeholder="Enter city name"
                    value={newStopCity}
                    onChange={(e) => setNewStopCity(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Country</Label>
                  <Input
                    placeholder="Enter country"
                    value={newStopCountry}
                    onChange={(e) => setNewStopCountry(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input
                    type="date"
                    value={newStopStartDate}
                    onChange={(e) => setNewStopStartDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input
                    type="date"
                    value={newStopEndDate}
                    onChange={(e) => setNewStopEndDate(e.target.value)}
                    min={newStopStartDate}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={addTripStop} className="flex-1">Add Stop</Button>
                <Button variant="outline" onClick={() => setShowAddStop(false)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center">
              <Button onClick={() => setShowAddStop(true)} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add New Stop
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}