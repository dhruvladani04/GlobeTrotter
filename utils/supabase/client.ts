import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

export const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

// Helper function to make authenticated API calls to our server
export async function apiCall(endpoint: string, options: RequestInit = {}, requireAuth: boolean = false) {
  try {
    const session = await supabase.auth.getSession();
    let token = publicAnonKey;

    // For protected endpoints, we need a valid session token
    if (requireAuth || endpoint.includes('/user/') || endpoint.includes('/admin/') || endpoint.includes('/bookings')) {
      if (session.data.session?.access_token) {
        token = session.data.session.access_token;
      } else {
        throw new Error('Authentication required. Please log in.');
      }
    }

    const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-0899184c${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      
      // Handle authentication errors specifically
      if (response.status === 401) {
        // Clear any stale session
        await supabase.auth.signOut();
        throw new Error('Session expired. Please log in again.');
      }
      
      throw new Error(errorData.error || `API call failed (${response.status})`);
    }

    return response.json();
  } catch (error) {
    console.error(`API call to ${endpoint} failed:`, error);
    throw error;
  }
}