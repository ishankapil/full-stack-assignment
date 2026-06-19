import { useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import FormInput from '../../components/FormInput';
import { dashboardLinks } from '../../data/mockData';

export default function UserSettingsPage() {
  const [preferences, setPreferences] = useState({
    city: 'Bengaluru',
    language: 'English',
    notifications: 'Enabled',
  });

  return (
    <DashboardLayout title="Customer Panel" links={dashboardLinks.user}>
      <section className="card">
        <p className="eyebrow">Settings</p>
        <h1>Personal Preferences</h1>
        <div className="form-grid two-columns">
          <FormInput
            label="Preferred City"
            value={preferences.city}
            onChange={(event) => setPreferences({ ...preferences, city: event.target.value })}
          />
          <FormInput
            label="Language"
            value={preferences.language}
            onChange={(event) => setPreferences({ ...preferences, language: event.target.value })}
          />
          <FormInput
            label="Notifications"
            value={preferences.notifications}
            onChange={(event) => setPreferences({ ...preferences, notifications: event.target.value })}
          />
        </div>
        <button className="btn btn-primary">Save Preferences</button>
      </section>
    </DashboardLayout>
  );
}
