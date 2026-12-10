import EventsPage from './EventsPage.jsx';

export default function HistoryPage({ user, onNotice, onNavigate }) {
  return <EventsPage section="history" user={user} onNotice={onNotice} onNavigate={onNavigate} />;
}
