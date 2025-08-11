import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

export function TripListings() {
  const trips = [
    { title: "Start Your View of the Trip", status: "Upcoming", date: "Aug 15" },
    { title: "Start Your View of the Trip", status: "Completed", date: "Jul 22" },
    { title: "Start Your View of the Trip", status: "Upcoming", date: "Sep 10" },
    { title: "Start Your View of the Trip", status: "Draft", date: "TBD" }
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>User Trip Listing (Screen 6)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {trips.map((trip, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <h3>{trip.title}</h3>
                    <p className="text-muted-foreground">{trip.date}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={trip.status === 'Completed' ? 'secondary' : 'default'}>
                      {trip.status}
                    </Badge>
                    <Button size="sm" variant="outline">View</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Create a new Trip (Screen 5)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label>Trip Title</label>
                <input className="w-full p-2 border rounded" placeholder="Trip Title" />
              </div>
              <div className="space-y-2">
                <label>Start Date</label>
                <input className="w-full p-2 border rounded" type="date" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label>Destination</label>
                <input className="w-full p-2 border rounded" placeholder="Destination" />
              </div>
              <div className="space-y-2">
                <label>End Date</label>
                <input className="w-full p-2 border rounded" type="date" />
              </div>
            </div>
            <div className="space-y-2">
              <label>Description</label>
              <textarea className="w-full p-2 border rounded h-20" placeholder="Trip description..."></textarea>
            </div>
            <p className="text-sm text-muted-foreground">Important: Places by neighbourhood settings</p>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="aspect-square border-2 border-dashed border-muted rounded-lg"></div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}