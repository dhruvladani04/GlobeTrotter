import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

export default function Home() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [pendingUserData, setPendingUserData] = useState(null);
  
  // Auth form states
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    phone_number: '',
    password: '',
    location: ''
  });
  const [otpData, setOtpData] = useState({ email: '', otp: '' });

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      setTimeout(() => {
        router.push('/users/dashboard');
      }, 100);
    }
  }, [isLoggedIn, router]);

  const checkAuth = () => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('userData');
    if (token && userData) {
      setIsLoggedIn(true);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await fetch('/api/user_auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', ...loginData })
      });

      const data = await response.json();
      
      if (response.ok) {
        // Store user data temporarily and send OTP
        setPendingUserData(data);
        setOtpData({ ...otpData, email: loginData.email });
        await sendOtp(loginData.email);
        setShowLogin(false);
        setShowOtpModal(true);
      } else {
        alert(data.message || 'Login failed');
      }
    } catch (error) {
      alert('Login error');
    }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await fetch('/api/user_auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'register', ...registerData })
      });

      const data = await response.json();
      
      if (response.ok) {
        // Store user data temporarily and send OTP
        setPendingUserData(data);
        setOtpData({ ...otpData, email: registerData.email });
        await sendOtp(registerData.email);
        setShowRegister(false);
        setShowOtpModal(true);
      } else {
        alert(data.message || 'Registration failed');
      }
    } catch (error) {
      alert('Registration error');
    }
    setLoading(false);
  };

  const sendOtp = async (email) => {
    try {
      const response = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      if (response.ok) {
        setOtpSent(true);
        alert('OTP sent to your email');
      } else {
        throw new Error('Failed to send OTP');
      }
    } catch (error) {
      alert('Failed to send OTP. Please try again.');
    }
  };

  const handleOtpVerification = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: otpData.email, otp: otpData.otp })
      });

      if (response.ok) {
        // OTP verified successfully, complete the login/registration
        localStorage.setItem('token', pendingUserData.token);
        localStorage.setItem('userData', JSON.stringify(pendingUserData.user));
        setIsLoggedIn(true);
        setShowOtpModal(false);
        setOtpData({ email: '', otp: '' });
        setPendingUserData(null);
        setOtpSent(false);
        setLoginData({ email: '', password: '' });
        setRegisterData({ name: '', email: '', phone_number: '', password: '', location: '' });
      } else {
        const data = await response.json();
        alert(data.message || 'Invalid OTP');
      }
    } catch (error) {
      alert('OTP verification failed');
    }
    setLoading(false);
  };

  const handleResendOtp = async () => {
    if (otpData.email) {
      await sendOtp(otpData.email);
    }
  };

  const closeOtpModal = () => {
    setShowOtpModal(false);
    setOtpData({ email: '', otp: '' });
    setPendingUserData(null);
    setOtpSent(false);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <header style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1>Travel Booking Platform</h1>
        <p>Discover amazing trips and book your next adventure</p>
        <div style={{ marginTop: '20px' }}>
          <button 
            onClick={() => setShowLogin(true)}
            style={{ margin: '0 10px', padding: '10px 20px', cursor: 'pointer' }}
          >
            Login
          </button>
          <button 
            onClick={() => setShowRegister(true)}
            style={{ margin: '0 10px', padding: '10px 20px', cursor: 'pointer' }}
          >
            Register
          </button>
          <button 
            onClick={() => router.push('/admin')}
            style={{ margin: '0 10px', padding: '10px 20px', cursor: 'pointer', backgroundColor: '#ccc' }}
          >
            Admin
          </button>
        </div>
      </header>

      {/* Login Modal */}
      {showLogin && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', 
          justifyContent: 'center', alignItems: 'center' 
        }}>
          <div style={{ 
            backgroundColor: 'white', padding: '30px', borderRadius: '8px',
            width: '400px', maxWidth: '90vw'
          }}>
            <h2>Login</h2>
            <form onSubmit={handleLogin}>
              <div style={{ marginBottom: '15px' }}>
                <input
                  type="email"
                  placeholder="Email"
                  value={loginData.email}
                  onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <input
                  type="password"
                  placeholder="Password"
                  value={loginData.password}
                  onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button type="submit" disabled={loading} style={{ padding: '10px 20px', cursor: 'pointer' }}>
                  {loading ? 'Logging in...' : 'Login'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowLogin(false)}
                  style={{ padding: '10px 20px', cursor: 'pointer', backgroundColor: '#ccc' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Modal */}
      {showRegister && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', 
          justifyContent: 'center', alignItems: 'center' 
        }}>
          <div style={{ 
            backgroundColor: 'white', padding: '30px', borderRadius: '8px',
            width: '400px', maxWidth: '90vw'
          }}>
            <h2>Register</h2>
            <form onSubmit={handleRegister}>
              <div style={{ marginBottom: '15px' }}>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={registerData.name}
                  onChange={(e) => setRegisterData({...registerData, name: e.target.value})}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <input
                  type="email"
                  placeholder="Email"
                  value={registerData.email}
                  onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={registerData.phone_number}
                  onChange={(e) => setRegisterData({...registerData, phone_number: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <input
                  type="text"
                  placeholder="Location"
                  value={registerData.location}
                  onChange={(e) => setRegisterData({...registerData, location: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <input
                  type="password"
                  placeholder="Password"
                  value={registerData.password}
                  onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button type="submit" disabled={loading} style={{ padding: '10px 20px', cursor: 'pointer' }}>
                  {loading ? 'Registering...' : 'Register'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowRegister(false)}
                  style={{ padding: '10px 20px', cursor: 'pointer', backgroundColor: '#ccc' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* OTP Verification Modal */}
      {showOtpModal && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', 
          justifyContent: 'center', alignItems: 'center' 
        }}>
          <div style={{ 
            backgroundColor: 'white', padding: '30px', borderRadius: '8px',
            width: '400px', maxWidth: '90vw'
          }}>
            <h2>Verify OTP</h2>
            <p style={{ marginBottom: '20px', color: '#666' }}>
              We've sent a 6-digit code to {otpData.email}
            </p>
            <form onSubmit={handleOtpVerification}>
              <div style={{ marginBottom: '15px' }}>
                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otpData.otp}
                  onChange={(e) => setOtpData({...otpData, otp: e.target.value})}
                  required
                  maxLength="6"
                  style={{ 
                    width: '100%', 
                    padding: '15px', 
                    borderRadius: '4px', 
                    border: '1px solid #ccc',
                    fontSize: '18px',
                    textAlign: 'center',
                    letterSpacing: '2px'
                  }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                <button type="submit" disabled={loading} style={{ padding: '10px 20px', cursor: 'pointer' }}>
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
                <button 
                  type="button" 
                  onClick={closeOtpModal}
                  style={{ padding: '10px 20px', cursor: 'pointer', backgroundColor: '#ccc' }}
                >
                  Cancel
                </button>
              </div>
              <div style={{ textAlign: 'center' }}>
                <button 
                  type="button" 
                  onClick={handleResendOtp}
                  disabled={loading}
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    color: '#007bff', 
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Resend OTP
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}