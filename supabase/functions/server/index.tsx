import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2.39.7';
import * as kv from './kv_store.tsx';

const app = new Hono();

// CORS and logging middleware
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

app.use('*', logger(console.log));

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// User Authentication Routes
app.post('/make-server-0899184c/auth/signup', async (c) => {
  try {
    const { email, password, name, phone } = await c.req.json();

    if (!email || !password || !name) {
      return c.json({ error: 'Email, password, and name are required' }, 400);
    }

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, phone },
      email_confirm: true // Auto-confirm since email server isn't configured
    });

    if (authError) {
      console.log('Auth signup error:', authError);
      return c.json({ error: `User signup failed: ${authError.message}` }, 400);
    }

    // Store additional user data in KV store
    const userData = {
      id: authData.user.id,
      name,
      email,
      phone: phone || null,
      location: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    await kv.set(`user:${authData.user.id}`, userData);

    return c.json({ 
      message: 'User created successfully',
      user: userData
    });

  } catch (error) {
    console.log('Signup error:', error);
    return c.json({ error: 'Internal server error during signup' }, 500);
  }
});

app.post('/make-server-0899184c/auth/signin', async (c) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    // Sign in with Supabase Auth
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      console.log('Auth signin error:', error);
      return c.json({ error: `Sign in failed: ${error.message}` }, 401);
    }

    // Get user data from KV store
    const userData = await kv.get(`user:${data.user.id}`);

    return c.json({
      message: 'Sign in successful',
      access_token: data.session.access_token,
      user: userData || {
        id: data.user.id,
        name: data.user.user_metadata.name || 'User',
        email: data.user.email
      }
    });

  } catch (error) {
    console.log('Signin error:', error);
    return c.json({ error: 'Internal server error during signin' }, 500);
  }
});

// Protected route middleware
const requireAuth = async (c: any, next: any) => {
  try {
    const authHeader = c.req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return c.json({ error: 'Authorization token required' }, 401);
    }

    const accessToken = authHeader.split(' ')[1];
    
    // Skip authentication for public anon key (for non-protected routes)
    if (accessToken === Deno.env.get('SUPABASE_ANON_KEY')) {
      return c.json({ error: 'Authentication required. Please log in.' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      console.log('Auth error:', error);
      return c.json({ error: 'Invalid or expired token' }, 401);
    }

    c.set('user', user);
    await next();
  } catch (error) {
    console.log('Auth middleware error:', error);
    return c.json({ error: 'Authentication failed' }, 401);
  }
};

// Package Management Routes
app.get('/make-server-0899184c/packages', async (c) => {
  try {
    const packages = await kv.getByPrefix('package:');
    return c.json({ packages: packages || [] });
  } catch (error) {
    console.log('Get packages error:', error);
    return c.json({ error: 'Failed to fetch packages' }, 500);
  }
});

app.get('/make-server-0899184c/packages/:id', async (c) => {
  try {
    const packageId = c.req.param('id');
    console.log('Looking for package with ID:', packageId);
    
    // Try different key formats
    let packageData = await kv.get(`package:${packageId}`);
    if (!packageData) {
      packageData = await kv.get(packageId);
    }
    if (!packageData) {
      packageData = await kv.get(`package:sample${packageId}`);
    }
    
    // If still not found, try searching all packages
    if (!packageData) {
      const allPackages = await kv.getByPrefix('package:');
      packageData = allPackages.find(pkg => 
        pkg.id === packageId || 
        pkg.id === `package:${packageId}` ||
        pkg.id.endsWith(packageId)
      );
    }
    
    if (!packageData) {
      console.log('Package not found for ID:', packageId);
      return c.json({ error: 'Package not found' }, 404);
    }

    console.log('Found package:', packageData.name);
    return c.json({ package: packageData });
  } catch (error) {
    console.log('Get package error:', error);
    return c.json({ error: 'Failed to fetch package' }, 500);
  }
});

app.get('/make-server-0899184c/destinations', async (c) => {
  try {
    const destinations = await kv.getByPrefix('destination:');
    return c.json({ destinations: destinations || [] });
  } catch (error) {
    console.log('Get destinations error:', error);
    return c.json({ error: 'Failed to fetch destinations' }, 500);
  }
});

app.post('/make-server-0899184c/admin/packages', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    
    // Check if user is admin (you can store admin status in user metadata or KV store)
    const adminData = await kv.get(`admin:${user.id}`);
    if (!adminData) {
      return c.json({ error: 'Admin access required' }, 403);
    }

    const packageData = await c.req.json();
    const packageId = `package:${Date.now()}`;
    
    const newPackage = {
      id: packageId,
      ...packageData,
      created_by: user.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    await kv.set(packageId, newPackage);

    return c.json({ 
      message: 'Package created successfully',
      package: newPackage
    });

  } catch (error) {
    console.log('Create package error:', error);
    return c.json({ error: 'Failed to create package' }, 500);
  }
});

app.put('/make-server-0899184c/admin/packages/:id', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const packageId = c.req.param('id');
    
    // Check admin access
    const adminData = await kv.get(`admin:${user.id}`);
    if (!adminData) {
      return c.json({ error: 'Admin access required' }, 403);
    }

    const packageData = await c.req.json();
    const existingPackage = await kv.get(packageId);
    
    if (!existingPackage) {
      return c.json({ error: 'Package not found' }, 404);
    }

    const updatedPackage = {
      ...existingPackage,
      ...packageData,
      updated_at: new Date().toISOString()
    };

    await kv.set(packageId, updatedPackage);

    return c.json({ 
      message: 'Package updated successfully',
      package: updatedPackage
    });

  } catch (error) {
    console.log('Update package error:', error);
    return c.json({ error: 'Failed to update package' }, 500);
  }
});

app.delete('/make-server-0899184c/admin/packages/:id', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const packageId = c.req.param('id');
    
    // Check admin access
    const adminData = await kv.get(`admin:${user.id}`);
    if (!adminData) {
      return c.json({ error: 'Admin access required' }, 403);
    }

    await kv.del(packageId);

    return c.json({ message: 'Package deleted successfully' });

  } catch (error) {
    console.log('Delete package error:', error);
    return c.json({ error: 'Failed to delete package' }, 500);
  }
});

// Booking Routes
app.post('/make-server-0899184c/bookings', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const bookingData = await c.req.json();
    
    const bookingId = `booking:${user.id}:${Date.now()}`;
    const booking = {
      id: bookingId,
      user_id: user.id,
      ...bookingData,
      status: 'Confirmed',
      booking_reference: `HH${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    await kv.set(bookingId, booking);

    return c.json({ 
      message: 'Booking created successfully',
      booking
    });

  } catch (error) {
    console.log('Create booking error:', error);
    return c.json({ error: 'Failed to create booking' }, 500);
  }
});

app.get('/make-server-0899184c/user/bookings', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const userBookings = await kv.getByPrefix(`booking:${user.id}:`);
    
    return c.json({ bookings: userBookings || [] });

  } catch (error) {
    console.log('Get user bookings error:', error);
    return c.json({ error: 'Failed to fetch bookings' }, 500);
  }
});

// Get specific booking by booking reference or ID
app.get('/make-server-0899184c/user/bookings/:bookingId', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const bookingId = c.req.param('bookingId');
    console.log('Looking for booking with ID:', bookingId);
    
    // Get all user bookings
    const userBookings = await kv.getByPrefix(`booking:${user.id}:`);
    
    // Find the booking by ID or booking reference
    const booking = userBookings?.find(b => 
      b.id === bookingId || 
      b.booking_reference === bookingId ||
      b.id.includes(bookingId)
    );
    
    if (!booking) {
      return c.json({ error: 'Booking not found' }, 404);
    }
    
    return c.json({ booking });
    
  } catch (error) {
    console.log('Get booking error:', error);
    return c.json({ error: 'Failed to fetch booking' }, 500);
  }
});

app.post('/make-server-0899184c/user/bookings/:bookingId/cancel', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const bookingId = c.req.param('bookingId');
    
    // Find the booking
    const userBookings = await kv.getByPrefix(`booking:${user.id}:`);
    const booking = userBookings?.find(b => b.booking_reference === bookingId || b.id.includes(bookingId));
    
    if (!booking) {
      return c.json({ error: 'Booking not found' }, 404);
    }

    // Check if booking can be cancelled
    if (booking.status === 'Cancelled') {
      return c.json({ error: 'Booking is already cancelled' }, 400);
    }

    if (booking.status === 'Completed') {
      return c.json({ error: 'Cannot cancel completed booking' }, 400);
    }

    // Update booking status
    const updatedBooking = {
      ...booking,
      status: 'Cancelled',
      cancelled_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    await kv.set(booking.id, updatedBooking);

    return c.json({ 
      message: 'Booking cancelled successfully. Refund will be processed within 5-7 business days.',
      booking: updatedBooking
    });

  } catch (error) {
    console.log('Cancel booking error:', error);
    return c.json({ error: 'Failed to cancel booking' }, 500);
  }
});

// Wishlist Routes
app.post('/make-server-0899184c/user/wishlist', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const { destinationId } = await c.req.json();
    
    if (!destinationId) {
      return c.json({ error: 'Destination ID is required' }, 400);
    }

    const wishlistKey = `wishlist:${user.id}`;
    let wishlist = await kv.get(wishlistKey) || [];
    
    if (!Array.isArray(wishlist)) {
      wishlist = [];
    }

    if (!wishlist.includes(destinationId)) {
      wishlist.push(destinationId);
      await kv.set(wishlistKey, wishlist);
    }

    return c.json({ 
      message: 'Added to wishlist',
      wishlist
    });

  } catch (error) {
    console.log('Add to wishlist error:', error);
    return c.json({ error: 'Failed to add to wishlist' }, 500);
  }
});

app.delete('/make-server-0899184c/user/wishlist/:destinationId', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const destinationId = c.req.param('destinationId');
    
    const wishlistKey = `wishlist:${user.id}`;
    let wishlist = await kv.get(wishlistKey) || [];
    
    if (Array.isArray(wishlist)) {
      wishlist = wishlist.filter(id => id !== destinationId);
      await kv.set(wishlistKey, wishlist);
    }

    return c.json({ 
      message: 'Removed from wishlist',
      wishlist
    });

  } catch (error) {
    console.log('Remove from wishlist error:', error);
    return c.json({ error: 'Failed to remove from wishlist' }, 500);
  }
});

app.get('/make-server-0899184c/user/wishlist', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const wishlistKey = `wishlist:${user.id}`;
    const wishlist = await kv.get(wishlistKey) || [];
    
    return c.json({ wishlist });

  } catch (error) {
    console.log('Get wishlist error:', error);
    return c.json({ error: 'Failed to fetch wishlist' }, 500);
  }
});

// Admin setup route (for demo purposes)
app.post('/make-server-0899184c/setup-admin', async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    // Create admin user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: email || 'admin@holidayhub.com',
      password: password || 'admin123',
      user_metadata: { name: 'Admin', role: 'admin' },
      email_confirm: true
    });

    if (authError) {
      console.log('Admin creation error:', authError);
      return c.json({ error: `Admin creation failed: ${authError.message}` }, 400);
    }

    // Store admin data
    const adminData = {
      id: authData.user.id,
      username: 'admin',
      email: authData.user.email,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    await kv.set(`admin:${authData.user.id}`, adminData);
    await kv.set(`user:${authData.user.id}`, {
      id: authData.user.id,
      name: 'Admin',
      email: authData.user.email,
      isAdmin: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    return c.json({ 
      message: 'Admin user created successfully',
      admin: adminData
    });

  } catch (error) {
    console.log('Setup admin error:', error);
    return c.json({ error: 'Failed to setup admin user' }, 500);
  }
});

// Initialize demo data
app.post('/make-server-0899184c/init-demo-data', async (c) => {
  try {
    console.log('Initializing demo data...');

    // Create demo user
    const { data: demoUser, error: demoError } = await supabase.auth.admin.createUser({
      email: 'demo@holidayhub.com',
      password: 'demo123',
      user_metadata: { name: 'Demo User' },
      email_confirm: true
    });

    if (demoError && !demoError.message.includes('already been registered')) {
      console.log('Demo user creation error:', demoError);
      return c.json({ error: `Demo user creation failed: ${demoError.message}` }, 400);
    }

    // Store demo user data
    if (demoUser?.user?.id) {
      await kv.set(`user:${demoUser.user.id}`, {
        id: demoUser.user.id,
        name: 'Demo User',
        email: 'demo@holidayhub.com',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    }

    // Create admin user
    const { data: adminUser, error: adminError } = await supabase.auth.admin.createUser({
      email: 'admin@holidayhub.com',
      password: 'admin123',
      user_metadata: { name: 'Admin', role: 'admin' },
      email_confirm: true
    });

    if (adminError && !adminError.message.includes('already been registered')) {
      console.log('Admin user creation error:', adminError);
    }

    // Store admin user data
    if (adminUser?.user?.id) {
      await kv.set(`admin:${adminUser.user.id}`, {
        id: adminUser.user.id,
        username: 'admin',
        email: 'admin@holidayhub.com',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      await kv.set(`user:${adminUser.user.id}`, {
        id: adminUser.user.id,
        name: 'Admin',
        email: 'admin@holidayhub.com',
        isAdmin: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    }

    // Add comprehensive sample packages
    const samplePackages = [
      {
        id: '1',
        name: 'Tropical Paradise Getaway',
        destination: 'Maldives',
        duration: '5 Days 4 Nights',
        price: 45999,
        originalPrice: 55999,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=300&fit=crop',
        rating: 4.8,
        reviews: 256,
        inclusions: ['flights', 'hotels', 'meals', 'transfers'],
        highlights: ['Water Villa Stay', 'Sunset Cruise', 'Spa Treatment'],
        description: 'Experience luxury in the pristine waters of the Maldives with overwater villas and world-class service.',
        itinerary: '5 Days 4 Nights',
        discount: '18% OFF',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: '2',
        name: 'Royal Rajasthan Heritage Tour',
        destination: 'Rajasthan, India',
        duration: '7 Days 6 Nights',
        price: 28999,
        originalPrice: 35999,
        image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=500&h=300&fit=crop',
        rating: 4.6,
        reviews: 189,
        inclusions: ['hotels', 'meals', 'transfers', 'sightseeing'],
        highlights: ['Udaipur Palace', 'Desert Safari', 'Cultural Shows'],
        description: 'Discover the royal heritage of Rajasthan with magnificent palaces, forts, and cultural experiences.',
        itinerary: '7 Days 6 Nights',
        discount: '20% OFF',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: '3',
        name: 'Swiss Alps Adventure',
        destination: 'Switzerland',
        duration: '6 Days 5 Nights',
        price: 89999,
        originalPrice: 109999,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=300&fit=crop',
        rating: 4.9,
        reviews: 178,
        inclusions: ['flights', 'hotels', 'breakfast', 'transfers'],
        highlights: ['Jungfraujoch', 'Lake Geneva', 'Cable Car Rides'],
        description: 'Adventure through the stunning Swiss Alps with breathtaking mountain views and alpine experiences.',
        itinerary: '6 Days 5 Nights',
        discount: '18% OFF',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];

    for (const pkg of samplePackages) {
      // Store with multiple key formats for compatibility
      await kv.set(`package:${pkg.id}`, pkg);
      await kv.set(pkg.id, pkg);
    }

    return c.json({ 
      message: 'Demo data initialized successfully',
      users: demoUser && adminUser ? 2 : (demoUser || adminUser) ? 1 : 0,
      packages: samplePackages.length
    });

  } catch (error) {
    console.log('Initialize demo data error:', error);
    return c.json({ error: 'Failed to initialize demo data' }, 500);
  }
});

// Health check
app.get('/make-server-0899184c/health', (c) => {
  return c.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

Deno.serve(app.fetch);