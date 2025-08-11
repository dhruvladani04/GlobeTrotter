import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Shield, 
  User, 
  Lock, 
  ArrowRight, 
  CheckCircle, 
  AlertCircle, 
  Copy,
  ExternalLink,
  Settings
} from 'lucide-react';

interface AdminAccessGuideProps {
  onNavigateToAdmin: () => void;
  onNavigateToLogin: () => void;
}

export function AdminAccessGuide({ onNavigateToAdmin, onNavigateToLogin }: AdminAccessGuideProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const credentials = {
    admin: {
      email: 'admin@holidayhub.com',
      username: 'admin',
      password: 'admin123'
    },
    demo: {
      email: 'demo@holidayhub.com',
      password: 'demo123'
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">HolidayHub Admin Access</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Welcome to the HolidayHub travel platform. Use the credentials below to access different parts of the system.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Admin Access */}
          <Card className="border-2 border-blue-200 bg-blue-50/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-600 rounded-lg">
                  <Settings className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl text-blue-900">Admin Dashboard</CardTitle>
                  <CardDescription>
                    Manage travel packages, view bookings, and control the platform
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  Use these credentials to access the admin panel
                </AlertDescription>
              </Alert>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                  <div>
                    <div className="text-sm font-medium text-gray-700">Email</div>
                    <div className="font-mono text-sm">{credentials.admin.email}</div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(credentials.admin.email, 'admin-email')}
                  >
                    {copiedField === 'admin-email' ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>

                <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                  <div>
                    <div className="text-sm font-medium text-gray-700">Username (Alternative)</div>
                    <div className="font-mono text-sm">{credentials.admin.username}</div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(credentials.admin.username, 'admin-username')}
                  >
                    {copiedField === 'admin-username' ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>

                <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                  <div>
                    <div className="text-sm font-medium text-gray-700">Password</div>
                    <div className="font-mono text-sm">{credentials.admin.password}</div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(credentials.admin.password, 'admin-password')}
                  >
                    {copiedField === 'admin-password' ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <div className="pt-2">
                <Button 
                  onClick={onNavigateToAdmin} 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Access Admin Dashboard
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>

              <div className="text-xs text-gray-500 space-y-1">
                <div>• Create and edit travel packages</div>
                <div>• Manage bookings and customer data</div>
                <div>• View analytics and reports</div>
                <div>• Configure system settings</div>
              </div>
            </CardContent>
          </Card>

          {/* Demo User Access */}
          <Card className="border-2 border-green-200 bg-green-50/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-600 rounded-lg">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl text-green-900">Demo User Account</CardTitle>
                  <CardDescription>
                    Experience the platform as a regular customer
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  Use these credentials to test the customer experience
                </AlertDescription>
              </Alert>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                  <div>
                    <div className="text-sm font-medium text-gray-700">Email</div>
                    <div className="font-mono text-sm">{credentials.demo.email}</div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(credentials.demo.email, 'demo-email')}
                  >
                    {copiedField === 'demo-email' ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>

                <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                  <div>
                    <div className="text-sm font-medium text-gray-700">Password</div>
                    <div className="font-mono text-sm">{credentials.demo.password}</div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(credentials.demo.password, 'demo-password')}
                  >
                    {copiedField === 'demo-password' ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <div className="pt-2">
                <Button 
                  onClick={onNavigateToLogin} 
                  variant="outline"
                  className="w-full border-green-600 text-green-700 hover:bg-green-50"
                >
                  <User className="w-4 h-4 mr-2" />
                  Try Demo Account
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>

              <div className="text-xs text-gray-500 space-y-1">
                <div>• Browse travel packages</div>
                <div>• Search and filter destinations</div>
                <div>• Make bookings and payments</div>
                <div>• Manage trips and wishlist</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Access Instructions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600" />
              Quick Access Instructions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-semibold text-gray-900">For Admin Access:</h4>
                <ol className="text-sm text-gray-600 space-y-2">
                  <li className="flex items-start gap-2">
                    <Badge variant="outline" className="min-w-[20px] h-5 text-xs">1</Badge>
                    <span>Click "Access Admin Dashboard" above</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Badge variant="outline" className="min-w-[20px] h-5 text-xs">2</Badge>
                    <span>Enter username: <code className="bg-gray-100 px-1 rounded">admin</code></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Badge variant="outline" className="min-w-[20px] h-5 text-xs">3</Badge>
                    <span>Enter password: <code className="bg-gray-100 px-1 rounded">admin123</code></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Badge variant="outline" className="min-w-[20px] h-5 text-xs">4</Badge>
                    <span>Click "Login to Admin Panel"</span>
                  </li>
                </ol>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-gray-900">For Demo User:</h4>
                <ol className="text-sm text-gray-600 space-y-2">
                  <li className="flex items-start gap-2">
                    <Badge variant="outline" className="min-w-[20px] h-5 text-xs">1</Badge>
                    <span>Click "Try Demo Account" above</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Badge variant="outline" className="min-w-[20px] h-5 text-xs">2</Badge>
                    <span>Enter email: <code className="bg-gray-100 px-1 rounded">demo@holidayhub.com</code></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Badge variant="outline" className="min-w-[20px] h-5 text-xs">3</Badge>
                    <span>Enter password: <code className="bg-gray-100 px-1 rounded">demo123</code></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Badge variant="outline" className="min-w-[20px] h-5 text-xs">4</Badge>
                    <span>Click "Sign In"</span>
                  </li>
                </ol>
              </div>
            </div>

            <Alert className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Note:</strong> If this is your first time accessing the admin panel, the system will automatically create the admin account with the credentials above.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* System Features */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Features</CardTitle>
            <CardDescription>
              Explore what HolidayHub offers for travel management
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">Package Management</h4>
                <p className="text-sm text-gray-600">Create, edit, and manage comprehensive travel packages with detailed itineraries.</p>
              </div>
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">Booking System</h4>
                <p className="text-sm text-gray-600">Complete booking workflow with payment processing and customer management.</p>
              </div>
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">User Experience</h4>
                <p className="text-sm text-gray-600">Modern interface for searching, filtering, and booking travel packages.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}