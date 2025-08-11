import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export function TripSetup() {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Copy Recipe (Screen 1)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Paste</Label>
              <div className="border-2 border-dashed border-muted h-24 rounded-lg flex items-center justify-center">
                <span className="text-muted-foreground">Drop content here</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Categories</Label>
              <Input placeholder="Enter categories" />
            </div>
            <div className="space-y-2">
              <Label>Keywords</Label>
              <Input placeholder="Enter keywords" />
            </div>
            <div className="space-y-2">
              <Label>City</Label>
              <Input placeholder="Enter city" />
            </div>
            <Button className="w-full">Get Copy</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Registration Screen (Screen 2)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>First Name</Label>
                <Input placeholder="First Name" />
              </div>
              <div className="space-y-2">
                <Label>Last Name</Label>
                <Input placeholder="Last Name" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input type="email" placeholder="Email Address" />
            </div>
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input placeholder="Phone Number" />
            </div>
            <div className="space-y-2">
              <Label>City</Label>
              <Input placeholder="City" />
            </div>
            <div className="space-y-2">
              <Label>Country</Label>
              <Input placeholder="Country" />
            </div>
            <div className="space-y-2">
              <Label>Additional Information</Label>
              <Input placeholder="Additional info..." />
            </div>
            <Button className="w-full">Register Here</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}