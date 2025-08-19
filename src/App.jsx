import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Camera, Check, Clock, Truck, Users, ChefHat } from 'lucide-react';

const FoodWasteManagement = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setCurrentView] = useState('login');
  const [donations, setDonations] = useState([
    {
      id: 1,
      donorId: 'hotel123',
      donorName: 'Grand Palace Hotel',
      donorAddress: '123 Main St, City Center',
      foodType: 'Mixed Vegetarian Meals',
      quantity: '50 portions',
      expiryTime: '2 hours',
      status: 'available',
      coordinates: { lat: 13.0827, lng: 80.2707 },
      timestamp: new Date().toISOString(),
      acceptedBy: null,
      pickupPhoto: null
    }
  ]);
  
  const [notifications, setNotifications] = useState([]);
  const [trackingNgo, setTrackingNgo] = useState(null);

  // Mock users database
  const users = {
    hotels: [
      { id: 'hotel123', name: 'Grand Palace Hotel', email: 'hotel@grandpalace.com', password: 'hotel123', address: '123 Main St, City Center' },
      { id: 'catering456', name: 'Elite Catering', email: 'catering@elite.com', password: 'catering123', address: '456 Business District' }
    ],
    ngos: [
      { id: 'ngo789', name: 'Food For All NGO', email: 'ngo@foodforall.com', password: 'ngo123', address: '789 Service Road', coordinates: { lat: 13.0850, lng: 80.2750 } },
      { id: 'ngo101', name: 'Helping Hands', email: 'help@hands.com', password: 'help123', address: '101 Care Street', coordinates: { lat: 13.0800, lng: 80.2680 } }
    ]
  };

  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
    userType: 'hotel'
  });

  const [donationForm, setDonationForm] = useState({
    foodType: '',
    quantity: '',
    expiryTime: '',
    specialInstructions: ''
  });

  const handleLogin = () => {
    const userDatabase = loginForm.userType === 'hotel' ? users.hotels : users.ngos;
    const user = userDatabase.find(u => u.email === loginForm.email && u.password === loginForm.password);
    
    if (user) {
      setCurrentUser({ ...user, userType: loginForm.userType });
      setCurrentView(loginForm.userType === 'hotel' ? 'hotel-dashboard' : 'ngo-dashboard');
      
      // Add welcome notification for NGOs
      if (loginForm.userType === 'ngo') {
        const availableDonations = donations.filter(d => d.status === 'available');
        if (availableDonations.length > 0) {
          setNotifications([`${availableDonations.length} food donations available in your area!`]);
        }
      }
    } else {
      alert('Invalid credentials!');
    }
  };

  const handleCreateDonation = () => {
    if (!donationForm.foodType || !donationForm.quantity || !donationForm.expiryTime) {
      alert('Please fill all required fields');
      return;
    }

    const newDonation = {
      id: Date.now(),
      donorId: currentUser.id,
      donorName: currentUser.name,
      donorAddress: currentUser.address,
      foodType: donationForm.foodType,
      quantity: donationForm.quantity,
      expiryTime: donationForm.expiryTime,
      specialInstructions: donationForm.specialInstructions,
      status: 'available',
      coordinates: { lat: 13.0827 + (Math.random() - 0.5) * 0.01, lng: 80.2707 + (Math.random() - 0.5) * 0.01 },
      timestamp: new Date().toISOString(),
      acceptedBy: null,
      pickupPhoto: null
    };

    setDonations([...donations, newDonation]);
    setDonationForm({ foodType: '', quantity: '', expiryTime: '', specialInstructions: '' });
    
    // Notify all NGOs
    setNotifications(['New food donation posted! Check available donations.']);
    alert('Donation posted successfully! NGOs in your area have been notified.');
  };

  const handleAcceptDonation = (donationId) => {
    setDonations(donations.map(d => 
      d.id === donationId 
        ? { ...d, status: 'accepted', acceptedBy: currentUser.id, acceptedByName: currentUser.name }
        : d
    ));
    
    // Start tracking
    setTrackingNgo({
      ngoId: currentUser.id,
      ngoName: currentUser.name,
      donationId: donationId,
      status: 'en_route',
      currentLocation: currentUser.coordinates
    });
    
    alert('Donation accepted! You can now track your pickup route.');
  };

  const handlePhotoUpload = (donationId, event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setDonations(donations.map(d => 
          d.id === donationId 
            ? { ...d, pickupPhoto: e.target.result, status: 'completed' }
            : d
        ));
        setTrackingNgo(null);
        alert('Photo uploaded successfully! Transaction completed.');
      };
      reader.readAsDataURL(file);
    }
  };

  const LoginPage = () => (
    <div style={styles.container}>
      <div style={styles.loginCard}>
        <div style={styles.header}>
          <h1 style={styles.title}>Food Waste Management Platform</h1>
          <p style={styles.subtitle}>Connecting food donors with NGOs to reduce waste</p>
        </div>
        
        <div style={styles.userTypeSelector}>
          <button 
            style={{
              ...styles.userTypeButton,
              ...(loginForm.userType === 'hotel' ? styles.activeUserType : {})
            }}
            onClick={() => setLoginForm({...loginForm, userType: 'hotel'})}
          >
            <ChefHat size={20} />
            Hotel/Catering
          </button>
          <button 
            style={{
              ...styles.userTypeButton,
              ...(loginForm.userType === 'ngo' ? styles.activeUserType : {})
            }}
            onClick={() => setLoginForm({...loginForm, userType: 'ngo'})}
          >
            <Users size={20} />
            NGO
          </button>
        </div>

        <div style={styles.form}>
          <input
            type="email"
            placeholder="Email"
            value={loginForm.email}
            onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
            style={{
              ...styles.input,
              ':focus': { borderColor: '#059669', boxShadow: '0 0 0 3px rgba(5, 150, 105, 0.1)' }
            }}
            onFocus={(e) => e.target.style.borderColor = '#059669'}
            onBlur={(e) => e.target.style.borderColor = '#E5E7EB'}
          />
          <input
            type="password"
            placeholder="Password"
            value={loginForm.password}
            onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
            style={{
              ...styles.input,
              ':focus': { borderColor: '#059669', boxShadow: '0 0 0 3px rgba(5, 150, 105, 0.1)' }
            }}
            onFocus={(e) => e.target.style.borderColor = '#059669'}
            onBlur={(e) => e.target.style.borderColor = '#E5E7EB'}
          />
          <button onClick={handleLogin} style={styles.loginButton}>
            Sign In
          </button>
        </div>

        <div style={styles.demoCredentials}>
          <h3>Demo Credentials:</h3>
          <div style={styles.credentialGroup}>
            <strong>Hotel/Catering:</strong>
            <p>Email: hotel@grandpalace.com | Password: hotel123</p>
            <p>Email: catering@elite.com | Password: catering123</p>
          </div>
          <div style={styles.credentialGroup}>
            <strong>NGO:</strong>
            <p>Email: ngo@foodforall.com | Password: ngo123</p>
            <p>Email: help@hands.com | Password: help123</p>
          </div>
        </div>
      </div>
    </div>
  );

  const HotelDashboard = () => (
    <div style={styles.container}>
      <div style={styles.dashboard}>
        <div style={styles.header}>
          <h1>Welcome, {currentUser.name}</h1>
          <button onClick={() => setCurrentUser(null) || setCurrentView('login')} style={styles.logoutButton}>
            Logout
          </button>
        </div>

        <div style={styles.section}>
          <h2>Create Food Donation</h2>
          <div style={styles.form}>
            <input
              type="text"
              placeholder="Food Type (e.g., Vegetarian Meals, Sandwiches)"
              value={donationForm.foodType}
              onChange={(e) => setDonationForm({...donationForm, foodType: e.target.value})}
              style={styles.input}
              onFocus={(e) => e.target.style.borderColor = '#059669'}
              onBlur={(e) => e.target.style.borderColor = '#E5E7EB'}
            />
            <input
              type="text"
              placeholder="Quantity (e.g., 50 portions, 20kg)"
              value={donationForm.quantity}
              onChange={(e) => setDonationForm({...donationForm, quantity: e.target.value})}
              style={styles.input}
              onFocus={(e) => e.target.style.borderColor = '#059669'}
              onBlur={(e) => e.target.style.borderColor = '#E5E7EB'}
            />
            <select
              value={donationForm.expiryTime}
              onChange={(e) => setDonationForm({...donationForm, expiryTime: e.target.value})}
              style={styles.input}
              onFocus={(e) => e.target.style.borderColor = '#059669'}
              onBlur={(e) => e.target.style.borderColor = '#E5E7EB'}
            >
              <option value="">Select Expiry Time</option>
              <option value="1 hour">1 hour</option>
              <option value="2 hours">2 hours</option>
              <option value="3 hours">3 hours</option>
              <option value="4 hours">4 hours</option>
            </select>
            <textarea
              placeholder="Special Instructions (optional)"
              value={donationForm.specialInstructions}
              onChange={(e) => setDonationForm({...donationForm, specialInstructions: e.target.value})}
              style={{...styles.input, height: '100px', resize: 'vertical'}}
              onFocus={(e) => e.target.style.borderColor = '#059669'}
              onBlur={(e) => e.target.style.borderColor = '#E5E7EB'}
            />
            <button onClick={handleCreateDonation} style={styles.primaryButton}>
              Post Donation
            </button>
          </div>
        </div>

        <div style={styles.section}>
          <h2>Your Donations</h2>
          <div style={styles.donationsList}>
            {donations.filter(d => d.donorId === currentUser.id).map(donation => (
              <div key={donation.id} style={styles.donationCard}>
                <div style={styles.donationHeader}>
                  <h3>{donation.foodType}</h3>
                <span style={{
                    ...styles.statusBadge,
                    backgroundColor: donation.status === 'available' ? '#059669' : 
                                   donation.status === 'accepted' ? '#F59E0B' : '#6B7280'
                  }}>
                    {donation.status}
                  </span>
                </div>
                <p><strong>Quantity:</strong> {donation.quantity}</p>
                <p><strong>Expires in:</strong> {donation.expiryTime}</p>
                {donation.acceptedByName && (
                  <p><strong>Accepted by:</strong> {donation.acceptedByName}</p>
                )}
                {donation.pickupPhoto && (
                  <div>
                    <p><strong>Delivery Photo:</strong></p>
                    <img src={donation.pickupPhoto} alt="Delivery confirmation" style={styles.photo} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const NGODashboard = () => (
    <div style={styles.container}>
      <div style={styles.dashboard}>
        <div style={styles.header}>
          <h1>Welcome, {currentUser.name}</h1>
          <button onClick={() => setCurrentUser(null) || setCurrentView('login')} style={styles.logoutButton}>
            Logout
          </button>
        </div>

        {notifications.length > 0 && (
          <div style={styles.notifications}>
            {notifications.map((notification, index) => (
              <div key={index} style={styles.notification}>
                {notification}
                <button onClick={() => setNotifications(notifications.filter((_, i) => i !== index))}>
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {trackingNgo && (
          <div style={styles.trackingSection}>
            <h2>Current Pickup - Live Tracking</h2>
            <div style={styles.trackingCard}>
              <div style={styles.mapContainer}>
                <div id="map" style={styles.map}>
                  <iframe
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=80.2650,13.0750,80.2750,13.0850&layer=mapnik&marker=13.0827,80.2707`}
                    style={styles.mapFrame}
                    frameBorder="0"
                    scrolling="no"
                    title="Tracking Map"
                  />
                </div>
                <div style={styles.trackingInfo}>
                  <div style={styles.trackingStatus}>
                    <Truck size={24} color="#059669" />
                    <div>
                      <p style={styles.statusText}>Status: En Route to Pickup</p>
                      <p style={styles.etaText}>ETA: 15 minutes</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div style={styles.uploadSection}>
                <h3 style={styles.uploadTitle}>Upload Delivery Photo</h3>
                <p style={styles.uploadDescription}>Please take a photo after delivering the food to complete the transaction</p>
                <div style={styles.uploadArea}>
                  <Camera size={32} color="#6B7280" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(trackingNgo.donationId, e)}
                    style={styles.fileInput}
                  />
                  <p style={styles.uploadHint}>Click to select photo or take camera shot</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div style={styles.section}>
          <h2>Available Donations</h2>
          <div style={styles.donationsList}>
            {donations.filter(d => d.status === 'available').map(donation => (
              <div key={donation.id} style={styles.donationCard}>
                <div style={styles.donationHeader}>
                  <h3>{donation.foodType}</h3>
                  <span style={{...styles.statusBadge, backgroundColor: '#059669'}}>
                    Available
                  </span>
                </div>
                <p><strong>From:</strong> {donation.donorName}</p>
                <p><strong>Address:</strong> {donation.donorAddress}</p>
                <p><strong>Quantity:</strong> {donation.quantity}</p>
                <p><strong>Expires in:</strong> {donation.expiryTime}</p>
                <p><strong>Posted:</strong> {new Date(donation.timestamp).toLocaleString()}</p>
                <button 
                  onClick={() => handleAcceptDonation(donation.id)}
                  style={styles.acceptButton}
                  disabled={trackingNgo !== null}
                >
                  <Check size={16} />
                  Accept Donation
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.section}>
          <h2>Your Accepted Donations</h2>
          <div style={styles.donationsList}>
            {donations.filter(d => d.acceptedBy === currentUser.id).map(donation => (
              <div key={donation.id} style={styles.donationCard}>
                <div style={styles.donationHeader}>
                  <h3>{donation.foodType}</h3>
                  <span style={{
                    ...styles.statusBadge,
                    backgroundColor: donation.status === 'completed' ? '#6B7280' : '#F59E0B'
                  }}>
                    {donation.status}
                  </span>
                </div>
                <p><strong>From:</strong> {donation.donorName}</p>
                <p><strong>Address:</strong> {donation.donorAddress}</p>
                <p><strong>Quantity:</strong> {donation.quantity}</p>
                {donation.pickupPhoto && (
                  <div>
                    <p><strong>Delivery Photo:</strong></p>
                    <img src={donation.pickupPhoto} alt="Delivery confirmation" style={styles.photo} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const styles = {
    container: {
      minHeight: '100vh',
      backgroundColor: '#F8FAFC',
      padding: '20px',
      fontFamily: '"Inter", "Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
      lineHeight: '1.6'
    },
    loginCard: {
      maxWidth: '500px',
      margin: '50px auto',
      backgroundColor: '#FFFFFF',
      padding: '40px',
      borderRadius: '16px',
      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
      border: '1px solid #E5E7EB'
    },
    dashboard: {
      maxWidth: '1200px',
      margin: '0 auto'
    },
    header: {
      display: 'flex',
      color: 'BLACK',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '30px',
      paddingBottom: '20px',
      borderBottom: '2px solid #E5E7EB'
    },
    title: {
      color: '#1F2937',
      marginBottom: '10px',
      textAlign: 'center',
      fontSize: '28px',
      fontWeight: '700'
    },
    subtitle: {
      color: '#6B7280',
      textAlign: 'center',
      marginBottom: '30px',
      fontSize: '16px'
    },
    userTypeSelector: {
      display: 'flex',
      gap: '12px',
      marginBottom: '30px'
    },
    userTypeButton: {
      flex: 1,
      padding: '16px',
      border: '2px solid #E5E7EB',
      backgroundColor: '#FFFFFF',
      borderRadius: '12px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '10px',
      transition: 'all 0.3s ease',
      fontSize: '14px',
      fontWeight: '500',
      color: '#374151'
    },
    activeUserType: {
      borderColor: '#059669',
      backgroundColor: '#ECFDF5',
      color: '#059669'
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '18px'
    },
    input: {
      padding: '14px 16px',
      border: '2px solid #E5E7EB',
      borderRadius: '10px',
      fontSize: '16px',
      width: '100%',
      boxSizing: 'border-box',
      backgroundColor: '#FFFFFF',
      color: '#1F2937',
      transition: 'border-color 0.2s ease',
      outline: 'none'
    },
    loginButton: {
      padding: '14px',
      backgroundColor: '#059669',
      color: '#FFFFFF',
      border: 'none',
      borderRadius: '10px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'background-color 0.3s ease'
    },
    primaryButton: {
      padding: '14px 24px',
      backgroundColor: '#059669',
      color: '#FFFFFF',
      border: 'none',
      borderRadius: '10px',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: '600',
      transition: 'background-color 0.3s ease'
    },
    acceptButton: {
      padding: '10px 20px',
      backgroundColor: '#0EA5E9',
      color: '#FFFFFF',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      marginTop: '12px',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'background-color 0.2s ease'
    },
    logoutButton: {
      padding: '10px 20px',
      backgroundColor: '#DC2626',
      color: '#FFFFFF',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500'
    },
    section: {
      backgroundColor: '#FFFFFF',
      color: 'BLACK',
      padding: '28px',
      marginBottom: '24px',
      borderRadius: '16px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
      border: '1px solid #E5E7EB'
    },
    donationsList: {
      display: 'grid',
      gap: '16px'
    },
    donationCard: {
      border: '2px solid #F3F4F6',
      padding: '24px',
      borderRadius: '12px',
      backgroundColor: '#FAFAFA',
      transition: 'border-color 0.2s ease'
    },
    donationHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '16px'
    },
    statusBadge: {
      padding: '6px 16px',
      borderRadius: '20px',
      color: '#FFFFFF',
      fontSize: '12px',
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    notifications: {
      marginBottom: '24px'
    },
    notification: {
      backgroundColor: '#ECFDF5',
      border: '1px solid #BBF7D0',
      color: '#047857',
      padding: '16px',
      borderRadius: '10px',
      marginBottom: '12px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      fontSize: '14px',
      fontWeight: '500'
    },
    trackingSection: {
      backgroundColor: '#FFFFFF',
      padding: '28px',
      marginBottom: '24px',
      borderRadius: '16px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
      border: '1px solid #E5E7EB'
    },
    trackingCard: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr',
      gap: '32px',
      alignItems: 'start'
    },
    mapContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    },
    map: {
      height: '300px',
      borderRadius: '12px',
      overflow: 'hidden',
      border: '2px solid #E5E7EB'
    },
    mapFrame: {
      width: '100%',
      height: '100%',
      border: 'none'
    },
    trackingInfo: {
      padding: '16px',
      backgroundColor: '#F0FDF4',
      borderRadius: '10px',
      border: '1px solid #BBF7D0'
    },
    trackingStatus: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    statusText: {
      margin: 0,
      color: '#047857',
      fontSize: '16px',
      fontWeight: '600'
    },
    etaText: {
      margin: 0,
      color: '#059669',
      fontSize: '14px'
    },
    uploadSection: {
      padding: '24px',
      border: '2px solid #E5E7EB',
      borderRadius: '12px',
      backgroundColor: '#FAFAFA',
      textAlign: 'center'
    },
    uploadTitle: {
      color: '#1F2937',
      marginBottom: '8px',
      fontSize: '18px',
      fontWeight: '600'
    },
    uploadDescription: {
      color: '#6B7280',
      marginBottom: '20px',
      fontSize: '14px'
    },
    uploadArea: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '12px',
      padding: '24px',
      border: '2px dashed #D1D5DB',
      borderRadius: '10px',
      backgroundColor: '#FFFFFF'
    },
    fileInput: {
      width: '100%',
      padding: '12px',
      border: '2px solid #E5E7EB',
      borderRadius: '8px',
      backgroundColor: '#FFFFFF',
      color: '#1F2937',
      cursor: 'pointer',
      fontSize: '14px'
    },
    uploadHint: {
      color: '#9CA3AF',
      fontSize: '12px',
      margin: 0
    },
    photo: {
      width: '200px',
      height: '150px',
      objectFit: 'cover',
      borderRadius: '8px',
      marginTop: '12px',
      border: '2px solid #E5E7EB'
    },
    demoCredentials: {
      marginTop: '32px',
      padding: '24px',
      color: 'BLACK',
      backgroundColor: '#F3F4F6',
      borderRadius: '12px',
      fontSize: '14px',
      border: '1px solid #D1D5DB'
    },
    credentialGroup: {
      marginBottom: '16px'
    }
  };

  return (
    <div>
      {currentView === 'login' && <LoginPage />}
      {currentView === 'hotel-dashboard' && <HotelDashboard />}
      {currentView === 'ngo-dashboard' && <NGODashboard />}
    </div>
  );
};

export default FoodWasteManagement;