import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, X, Edit2, Save, Camera, Eye, EyeOff, Lock } from 'lucide-react';

const UserProfilePopup = ({ isOpen, onClose, user, onUpdateProfile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    name: '',
    email: '',
    phone_number: '',
    location: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user && isOpen) {
      setEditData({
        name: user.name || '',
        email: user.email || '',
        phone_number: user.phone_number || '',
        location: user.location || ''
      });
    }
  }, [user, isOpen]);

  const validateForm = () => {
    const newErrors = {};

    if (!editData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!editData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(editData.email)) {
      newErrors.email = 'Email format is invalid';
    }

    if (editData.phone_number && !/^\+?[\d\s-()]+$/.test(editData.phone_number)) {
      newErrors.phone_number = 'Phone number format is invalid';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePassword = () => {
    const newErrors = {};

    if (!passwordData.currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }

    if (!passwordData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (passwordData.newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/update-profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editData)
      });

      if (response.ok) {
        const updatedUser = await response.json();
        
        // Update localStorage
        localStorage.setItem('userData', JSON.stringify(updatedUser));
        
        // Call parent component's update function
        if (onUpdateProfile) {
          onUpdateProfile(updatedUser);
        }
        
        setIsEditing(false);
        alert('Profile updated successfully!');
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('An error occurred while updating profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!validatePassword()) return;

    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });

      if (response.ok) {
        alert('Password changed successfully!');
        setShowPasswordChange(false);
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setErrors({});
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to change password');
      }
    } catch (error) {
      console.error('Error changing password:', error);
      alert('An error occurred while changing password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setShowPasswordChange(false);
    setEditData({
      name: user.name || '',
      email: user.email || '',
      phone_number: user.phone_number || '',
      location: user.location || ''
    });
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setErrors({});
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  if (!isOpen) return null;

  const styles = {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 50,
      padding: '16px'
    },
    modal: {
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
      maxWidth: '28rem',
      width: '100%',
      maxHeight: '90vh',
      overflowY: 'auto'
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '24px',
      borderBottom: '1px solid #e5e7eb'
    },
    title: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#111827',
      margin: 0
    },
    closeButton: {
      padding: '8px',
      backgroundColor: 'transparent',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
      color: '#6b7280'
    },
    content: {
      padding: '24px'
    },
    avatarSection: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      marginBottom: '24px'
    },
    avatarContainer: {
      position: 'relative'
    },
    avatar: {
      width: '80px',
      height: '80px',
      background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    cameraButton: {
      position: 'absolute',
      bottom: '-8px',
      right: '-8px',
      backgroundColor: '#3b82f6',
      color: 'white',
      border: 'none',
      borderRadius: '50%',
      padding: '8px',
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    },
    userName: {
      marginTop: '12px',
      fontSize: '18px',
      fontWeight: '500',
      color: '#111827',
      margin: '12px 0 0 0'
    },
    memberSince: {
      fontSize: '14px',
      color: '#6b7280',
      margin: '4px 0 0 0'
    },
    formSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    },
    inputGroup: {
      display: 'flex',
      flexDirection: 'column'
    },
    label: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#374151',
      marginBottom: '4px'
    },
    inputContainer: {
      position: 'relative'
    },
    iconLeft: {
      position: 'absolute',
      left: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#9ca3af',
      width: '16px',
      height: '16px'
    },
    input: {
      width: '100%',
      paddingLeft: '40px',
      paddingRight: '16px',
      paddingTop: '8px',
      paddingBottom: '8px',
      border: '1px solid #d1d5db',
      borderRadius: '8px',
      fontSize: '14px',
      transition: 'all 0.2s',
      outline: 'none',
      boxSizing: 'border-box'
    },
    inputDisabled: {
      backgroundColor: '#f9fafb'
    },
    inputError: {
      borderColor: '#ef4444'
    },
    inputFocus: {
      borderColor: '#3b82f6',
      boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)'
    },
    passwordInput: {
      paddingRight: '40px'
    },
    eyeButton: {
      position: 'absolute',
      right: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      backgroundColor: 'transparent',
      border: 'none',
      color: '#9ca3af',
      cursor: 'pointer',
      padding: '4px'
    },
    errorText: {
      fontSize: '12px',
      color: '#ef4444',
      marginTop: '4px'
    },
    buttonSection: {
      marginTop: '32px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    },
    primaryButton: {
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      backgroundColor: '#3b82f6',
      color: 'white',
      border: 'none',
      padding: '12px 16px',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    },
    secondaryButton: {
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      backgroundColor: '#6b7280',
      color: 'white',
      border: 'none',
      padding: '12px 16px',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    },
    buttonRow: {
      display: 'flex',
      gap: '12px'
    },
    cancelButton: {
      flex: 1,
      backgroundColor: '#e5e7eb',
      color: '#374151',
      border: 'none',
      padding: '12px 16px',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    },
    saveButton: {
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      backgroundColor: '#3b82f6',
      color: 'white',
      border: 'none',
      padding: '12px 16px',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    },
    disabledButton: {
      opacity: 0.5,
      cursor: 'not-allowed'
    },
    spinner: {
      width: '16px',
      height: '16px',
      border: '2px solid white',
      borderTop: '2px solid transparent',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    }
  };

  return (
    <>
      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .profile-input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .profile-button:hover {
          background-color: #2563eb;
        }
        
        .secondary-button:hover {
          background-color: #4b5563;
        }
        
        .cancel-button:hover {
          background-color: #d1d5db;
        }
        
        .close-button:hover {
          background-color: #f3f4f6;
        }
        
        .camera-button:hover {
          background-color: #2563eb;
        }
        
        .eye-button:hover {
          color: #6b7280;
        }
      `}</style>
      
      <div style={styles.overlay}>
        <div style={styles.modal}>
          {/* Header */}
          <div style={styles.header}>
            <h2 style={styles.title}>
              {isEditing || showPasswordChange ? 'Edit Profile' : 'My Profile'}
            </h2>
            <button
              onClick={onClose}
              style={styles.closeButton}
              className="close-button"
            >
              <X size={20} />
            </button>
          </div>

          {/* Profile Content */}
          <div style={styles.content}>
            {/* Profile Avatar */}
            <div style={styles.avatarSection}>
              <div style={styles.avatarContainer}>
                <div style={styles.avatar}>
                  <User size={32} color="white" />
                </div>
                {isEditing && (
                  <button 
                    style={styles.cameraButton} 
                    className="camera-button"
                  >
                    <Camera size={12} />
                  </button>
                )}
              </div>
              <h3 style={styles.userName}>
                {editData.name || 'User'}
              </h3>
              <p style={styles.memberSince}>
                Member since {new Date(user?.created_at).toLocaleDateString()}
              </p>
            </div>

            {/* Profile Form */}
            {!showPasswordChange ? (
              <div style={styles.formSection}>
                {/* Name */}
                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    Full Name
                  </label>
                  <div style={styles.inputContainer}>
                    <User style={styles.iconLeft} size={16} />
                    <input
                      type="text"
                      value={editData.name}
                      onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))}
                      disabled={!isEditing}
                      style={{
                        ...styles.input,
                        ...(errors.name ? styles.inputError : {}),
                        ...(!isEditing ? styles.inputDisabled : {})
                      }}
                      className="profile-input"
                      placeholder="Enter your full name"
                    />
                  </div>
                  {errors.name && <p style={styles.errorText}>{errors.name}</p>}
                </div>

                {/* Email */}
                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    Email Address
                  </label>
                  <div style={styles.inputContainer}>
                    <Mail style={styles.iconLeft} size={16} />
                    <input
                      type="email"
                      value={editData.email}
                      onChange={(e) => setEditData(prev => ({ ...prev, email: e.target.value }))}
                      disabled={!isEditing}
                      style={{
                        ...styles.input,
                        ...(errors.email ? styles.inputError : {}),
                        ...(!isEditing ? styles.inputDisabled : {})
                      }}
                      className="profile-input"
                      placeholder="Enter your email"
                    />
                  </div>
                  {errors.email && <p style={styles.errorText}>{errors.email}</p>}
                </div>

                {/* Phone */}
                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    Phone Number
                  </label>
                  <div style={styles.inputContainer}>
                    <Phone style={styles.iconLeft} size={16} />
                    <input
                      type="tel"
                      value={editData.phone_number}
                      onChange={(e) => setEditData(prev => ({ ...prev, phone_number: e.target.value }))}
                      disabled={!isEditing}
                      style={{
                        ...styles.input,
                        ...(errors.phone_number ? styles.inputError : {}),
                        ...(!isEditing ? styles.inputDisabled : {})
                      }}
                      className="profile-input"
                      placeholder="Enter your phone number"
                    />
                  </div>
                  {errors.phone_number && <p style={styles.errorText}>{errors.phone_number}</p>}
                </div>

                {/* Location */}
                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    Location
                  </label>
                  <div style={styles.inputContainer}>
                    <MapPin style={styles.iconLeft} size={16} />
                    <input
                      type="text"
                      value={editData.location}
                      onChange={(e) => setEditData(prev => ({ ...prev, location: e.target.value }))}
                      disabled={!isEditing}
                      style={{
                        ...styles.input,
                        ...(!isEditing ? styles.inputDisabled : {})
                      }}
                      className="profile-input"
                      placeholder="Enter your location"
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* Password Change Form */
              <div style={styles.formSection}>
                {/* Current Password */}
                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    Current Password
                  </label>
                  <div style={styles.inputContainer}>
                    <Lock style={styles.iconLeft} size={16} />
                    <input
                      type={showPasswords.current ? 'text' : 'password'}
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                      style={{
                        ...styles.input,
                        ...styles.passwordInput,
                        ...(errors.currentPassword ? styles.inputError : {})
                      }}
                      className="profile-input"
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('current')}
                      style={styles.eyeButton}
                      className="eye-button"
                    >
                      {showPasswords.current ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.currentPassword && <p style={styles.errorText}>{errors.currentPassword}</p>}
                </div>

                {/* New Password */}
                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    New Password
                  </label>
                  <div style={styles.inputContainer}>
                    <Lock style={styles.iconLeft} size={16} />
                    <input
                      type={showPasswords.new ? 'text' : 'password'}
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                      style={{
                        ...styles.input,
                        ...styles.passwordInput,
                        ...(errors.newPassword ? styles.inputError : {})
                      }}
                      className="profile-input"
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('new')}
                      style={styles.eyeButton}
                      className="eye-button"
                    >
                      {showPasswords.new ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.newPassword && <p style={styles.errorText}>{errors.newPassword}</p>}
                </div>

                {/* Confirm Password */}
                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    Confirm New Password
                  </label>
                  <div style={styles.inputContainer}>
                    <Lock style={styles.iconLeft} size={16} />
                    <input
                      type={showPasswords.confirm ? 'text' : 'password'}
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      style={{
                        ...styles.input,
                        ...styles.passwordInput,
                        ...(errors.confirmPassword ? styles.inputError : {})
                      }}
                      className="profile-input"
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('confirm')}
                      style={styles.eyeButton}
                      className="eye-button"
                    >
                      {showPasswords.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.confirmPassword && <p style={styles.errorText}>{errors.confirmPassword}</p>}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div style={styles.buttonSection}>
              {!isEditing && !showPasswordChange ? (
                <>
                  <button
                    onClick={() => setIsEditing(true)}
                    style={styles.primaryButton}
                    className="profile-button"
                  >
                    <Edit2 size={16} />
                    Edit Profile
                  </button>
                  <button
                    onClick={() => setShowPasswordChange(true)}
                    style={styles.secondaryButton}
                    className="secondary-button"
                  >
                    <Lock size={16} />
                    Change Password
                  </button>
                </>
              ) : (
                <div style={styles.buttonRow}>
                  <button
                    onClick={handleCancel}
                    style={styles.cancelButton}
                    className="cancel-button"
                    disabled={isLoading}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={showPasswordChange ? handlePasswordChange : handleSave}
                    disabled={isLoading}
                    style={{
                      ...styles.saveButton,
                      ...(isLoading ? styles.disabledButton : {})
                    }}
                    className="profile-button"
                  >
                    {isLoading ? (
                      <div style={styles.spinner} />
                    ) : (
                      <Save size={16} />
                    )}
                    {showPasswordChange ? 'Update Password' : 'Save Changes'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserProfilePopup;