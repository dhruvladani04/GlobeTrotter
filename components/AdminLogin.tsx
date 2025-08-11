import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Shield, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { apiCall, supabase } from '../utils/supabase/client';

interface AdminLoginProps {
  onLogin: () => void;
}

export function AdminLogin({ onLogin }: AdminLoginProps) {
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [setupMode, setSetupMode] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Try to sign in as admin using Supabase client
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.username.includes('@') ? credentials.username : `${credentials.username}@holidayhub.com`,
        password: credentials.password
      });

      if (error) {
        throw new Error(error.message);
      }

      // Check if user is admin
      if (data.user && data.user.user_metadata.role === 'admin') {
        onLogin();
      } else {
        setError('Admin access required');
      }
    } catch (err) {
      console.error('Admin login error:', err);
      setError(err instanceof Error ? err.message : 'Login failed');
      
      // If it's a "user not found" error, show setup option
      if (err instanceof Error && err.message.includes('Invalid login credentials')) {
        setSetupMode(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSetupAdmin = async () => {
    setLoading(true);
    setError('');

    try {
      // First initialize demo data which includes admin
      await apiCall('/init-demo-data', {
        method: 'POST'
      });

      // Now try to login with admin credentials
      const { data, error } = await supabase.auth.signInWithPassword({
        email: 'admin@holidayhub.com',
        password: 'admin123'
      });

      if (error) {
        throw new Error(error.message);
      }

      onLogin();
    } catch (err) {
      console.error('Admin setup error:', err);
      setError(err instanceof Error ? err.message : 'Setup failed');
    } finally {
      setLoading(false);
      setSetupMode(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl">Admin Login</CardTitle>
          <CardDescription>
            Access the admin dashboard to manage packages
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter admin username"
                value={credentials.username}
                onChange={(e) => setCredentials({...credentials, username: e.target.value})}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter admin password"
                  value={credentials.password}
                  onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-md">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            {setupMode && (
              <div className="text-sm text-blue-600 bg-blue-50 p-3 rounded-md">
                <p className="mb-2">Admin account not found. Would you like to create one?</p>
                <Button 
                  type="button" 
                  size="sm" 
                  onClick={handleSetupAdmin}
                  disabled={loading}
                >
                  {loading ? 'Setting up...' : 'Setup Admin Account'}
                </Button>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Login to Admin Panel'}
            </Button>
          </form>

          <div className="mt-6 p-4 bg-gray-50 rounded-md">
            <h4 className="text-sm font-medium mb-2">Admin Access:</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <div><strong>Username:</strong> admin (or admin@holidayhub.com)</div>
              <div><strong>Password:</strong> admin123</div>
              <div className="text-xs text-muted-foreground mt-2">
                If this is the first time, the system will create an admin account for you.
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}