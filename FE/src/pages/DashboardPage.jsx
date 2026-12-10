import EventsPage from './EventsPage.jsx';

export default function DashboardPage({ user, onNotice, onNavigate }) {
  return <EventsPage section="dashboard" user={user} onNotice={onNotice} onNavigate={onNavigate} />;
}
