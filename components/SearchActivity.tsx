import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

export function SearchActivity() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Activity Search Pages / City Search Page (Screen 11)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span>aaaFilllllll</span>
                <div className="flex gap-2">
                  <span>Category</span>
                  <span>Sort Order</span>
                  <span>Price</span>
                </div>
              </div>
              
              <div className="space-y-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p>Select out the Activity</p>
                    </div>
                    <Button size="sm" variant="outline">Select out the Activity</Button>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Itinerary Your Selection with budget selection (Screen 12)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label>Activity for a selected place</label>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span>Physical Activity</span>
                      <span>Request</span>
                    </div>
                    <Input placeholder="Day 1" />
                    <Input placeholder="Day 2" />
                    <Input placeholder="Day 3" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Input placeholder="Activity" />
                  <Input placeholder="Activity" />
                  <Input placeholder="Activity" />
                </div>
              </div>
              
              <div className="border-t pt-4">
                <p className="text-sm">Schedule flow from 4 Items #</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}