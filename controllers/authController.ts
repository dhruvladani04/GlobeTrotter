import { User } from '../data/types';
import { dummyUsers } from '../data/users';

// Mock authentication responses
export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  phone_number?: string;
  location?: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  message?: string;
  token?: string;
}

class AuthController {
  // Mock login function
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Find user by email (in real implementation, this would be a database query)
      const user = dummyUsers.find(u => u.email === credentials.email);

      if (!user) {
        return {
          success: false,
          message: 'User not found'
        };
      }

      // In real implementation, you would verify password hash
      // For demo purposes, accept any password
      
      return {
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone_number: user.phone_number,
          location: user.location,
          created_at: user.created_at,
          updated_at: user.updated_at
        },
        token: 'mock_jwt_token_' + user.id,
        message: 'Login successful'
      };

    } catch (error) {
      return {
        success: false,
        message: 'Login failed. Please try again.'
      };
    }
  }

  // Mock signup function
  async signup(userData: SignupRequest): Promise<AuthResponse> {
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Check if user already exists
      const existingUser = dummyUsers.find(u => u.email === userData.email);
      
      if (existingUser) {
        return {
          success: false,
          message: 'User with this email already exists'
        };
      }

      // Create new user (in real implementation, this would be saved to database)
      const newUser: User = {
        id: dummyUsers.length + 1,
        name: userData.name,
        email: userData.email,
        phone_number: userData.phone_number,
        location: userData.location,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Add to dummy users array (in real implementation, save to database)
      dummyUsers.push(newUser);

      return {
        success: true,
        user: newUser,
        token: 'mock_jwt_token_' + newUser.id,
        message: 'Account created successfully'
      };

    } catch (error) {
      return {
        success: false,
        message: 'Signup failed. Please try again.'
      };
    }
  }

  // Mock logout function
  async logout(): Promise<{ success: boolean; message: string }> {
    try {
      // In real implementation, you would invalidate the JWT token
      // or remove it from a blacklist/database
      
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return {
        success: true,
        message: 'Logged out successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Logout failed'
      };
    }
  }

  // Mock function to verify token
  async verifyToken(token: string): Promise<AuthResponse> {
    try {
      // In real implementation, you would verify JWT token
      if (!token.startsWith('mock_jwt_token_')) {
        return {
          success: false,
          message: 'Invalid token'
        };
      }

      const userId = parseInt(token.replace('mock_jwt_token_', ''));
      const user = dummyUsers.find(u => u.id === userId);

      if (!user) {
        return {
          success: false,
          message: 'User not found'
        };
      }

      return {
        success: true,
        user: user
      };

    } catch (error) {
      return {
        success: false,
        message: 'Token verification failed'
      };
    }
  }

  // Mock function to get current user
  getCurrentUser(token?: string): User | null {
    if (!token) return null;
    
    try {
      const userId = parseInt(token.replace('mock_jwt_token_', ''));
      return dummyUsers.find(u => u.id === userId) || null;
    } catch {
      return null;
    }
  }
}

// Export singleton instance
export const authController = new AuthController();