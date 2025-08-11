import { useState } from "react";
import { MapPin, Building, Activity, Route, Radio } from 'lucide-react';

import LocationsComponent from "../../components/LocationsComponent";
import HotelsComponent from "../../components/HotelsComponent";
import ActivitiesComponent from "../../components/ActivitiesComponent";
import TripsComponent from "../../components/TripsComponent";
import LiveTripsComponent from "../../components/LiveTripsComponent";
const styles = {
  // Main container styles
  dashboardContainer: {
    minHeight: '100vh',
    background: 'linear-gradient(to bottom right, #f8fafc, #eff6ff, #eef2ff)',
    fontFamily: 'sans-serif',
  },
  // Header styles
  header: {
    backgroundColor: 'white',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -4px rgba(0, 0, 0, 0.05)',
    borderBottom: '1px solid #f3f4f6',
  },
  headerContent: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '32px 16px',
  },
  headerTitleWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  headerTitle: {
    fontSize: '30px',
    fontWeight: 'bold',
    color: '#111827',
    letterSpacing: '-0.025em',
  },
  headerSubtitle: {
    marginTop: '8px',
    color: '#4b5563',
  },
  // Main content area
  mainContent: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '32px 16px',
  },
  // Tab navigation styles
  tabNavContainer: {
    marginBottom: '32px',
  },
  tabNav: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '8px',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
    border: '1px solid #e5e7eb',
    display: 'flex',
    gap: '8px',
  },
  tabButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    padding: '16px 24px',
    borderRadius: '12px',
    fontWeight: '500',
    fontSize: '14px',
    transition: 'all 0.2s ease-in-out',
    flex: 1,
    minWidth: 0,
    border: 'none',
    cursor: 'pointer',
    background: 'transparent',
    color: '#4b5563',
  },
  tabButtonActive: {
    background: 'linear-gradient(to right, #3b82f6, #4f46e5)',
    color: 'white',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
    transform: 'scale(1.05)',
  },
  // Footer styles
  footer: {
    backgroundColor: 'white',
    borderTop: '1px solid #e5e7eb',
    marginTop: '64px',
  },
  footerContent: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '32px 16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
  },
  footerText: {
    fontSize: '14px',
    color: '#6b7280',
  },
  footerStatusWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  statusIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    backgroundColor: '#34d399',
    borderRadius: '50%',
  },
  statusText: {
    fontSize: '14px',
    color: '#4b5563',
  },
  versionBadge: {
    fontSize: '12px',
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
    padding: '4px 12px',
    borderRadius: '9999px',
  },
};

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("locations");

  const tabs = [
    { id: "locations", label: "Locations", icon: MapPin, component: LocationsComponent },
    { id: "hotels", label: "Hotels", icon: Building, component: HotelsComponent },
    { id: "activities", label: "Activities", icon: Activity, component: ActivitiesComponent },
    { id: "trips", label: "Trips", icon: Route, component: TripsComponent },
    { id: "live-trips", label: "Live Trips", icon: Radio, component: LiveTripsComponent },
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component;

  return (
    <div style={styles.dashboardContainer}>
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.headerTitleWrapper}>
            <div>
              <h1 style={styles.headerTitle}>Travel Admin Dashboard</h1>
              <p style={styles.headerSubtitle}>Comprehensive platform for managing your travel business</p>
            </div>
          </div>
        </div>
      </header>

      <main style={styles.mainContent}>
        <div style={styles.tabNavContainer}>
          <nav style={styles.tabNav}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{ ...styles.tabButton, ...(isActive ? styles.tabButtonActive : {}) }}
                >
                  <Icon style={{ width: '20px', height: '20px', color: isActive ? 'white' : '#6b7280' }} />
                  <span style={{ fontWeight: '600' }}>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          {ActiveComponent && <ActiveComponent />}
        </div>
      </main>

      <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <p style={styles.footerText}>© 2025 Travel Admin Dashboard. All rights reserved.</p>
          <div style={styles.footerStatusWrapper}>
            <div style={styles.statusIndicator}>
              <div style={styles.statusDot}></div>
              <span style={styles.statusText}>System Online</span>
            </div>
            <div style={styles.versionBadge}>v2.1.0</div>
          </div>
        </div>
      </footer>
    </div>
  );
}