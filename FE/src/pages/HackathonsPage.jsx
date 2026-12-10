import EventsPage from './EventsPage.jsx';

export default function HackathonsPage({ user, onNotice, onNavigate }) {
  return <EventsPage section="hackathons" user={user} onNotice={onNotice} onNavigate={onNavigate} />;
}
