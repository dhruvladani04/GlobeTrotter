import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Users, MessageCircle, Heart, Share2, Calendar } from 'lucide-react';

export function Community() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center py-12">
        <div className="mx-auto w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-6">
          <Users className="w-12 h-12 text-white" />
        </div>
        <h1 className="mb-4">Travel Community</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Connect with fellow travelers, share experiences, and discover new destinations together.
        </p>
      </div>

      {/* Coming Soon Banner */}
      <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-dashed border-blue-200">
        <CardContent className="text-center py-12">
          <div className="space-y-4">
            <div className="text-6xl mb-4">🚀</div>
            <h2 className="text-2xl font-semibold text-blue-900">Coming Soon!</h2>
            <p className="text-blue-700 max-w-md mx-auto">
              We're building an amazing community platform where travelers can connect, share stories, and plan adventures together.
            </p>
            <div className="flex justify-center gap-4 pt-4">
              <Button variant="outline" disabled>
                <MessageCircle className="w-4 h-4 mr-2" />
                Join Discussions
              </Button>
              <Button variant="outline" disabled>
                <Share2 className="w-4 h-4 mr-2" />
                Share Stories
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Preview Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="opacity-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              Travel Forums
            </CardTitle>
            <CardDescription>
              Discuss destinations, share tips, and get advice from experienced travelers.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="opacity-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5" />
              Travel Stories
            </CardTitle>
            <CardDescription>
              Share your amazing travel experiences and inspire others to explore.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="opacity-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Group Trips
            </CardTitle>
            <CardDescription>
              Find travel companions and plan group adventures to exciting destinations.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Notification */}
      <Card className="bg-yellow-50 border-yellow-200">
        <CardContent className="text-center py-6">
          <p className="text-yellow-800">
            <strong>Stay tuned!</strong> Follow us on social media to get notified when the community platform launches.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}