import { json } from '../apiClient.js';
import useWorkspaceData from '../hooks/useWorkspaceData.js';
import { Button, Card, Empty, Heading, Loading } from '../components/WorkspaceUI.jsx';

export default function EventDetailsPage({ user, eventId, onNotice, onNavigate }) {
  const { data: event, busy, load, send } = useWorkspaceData('event-details', user, onNotice, eventId);
  const organizer = user.role === 'organizer';

  if (busy && !event?.id) return <section className="content"><Loading>Loading hackathon details…</Loading></section>;
  if (!event?.id) return <section className="content">
    <Heading eyebrow="HACKATHONS" title="Hackathon details" subtitle="Choose an event to view its details." refresh={load} />
    <Empty>This event could not be loaded.</Empty>
    <button className="outline" onClick={() => onNavigate('hackathons')}>Back to hackathons</button>
  </section>;

  return <section className="content">
    <Heading eyebrow={organizer ? 'ORGANIZER WORKSPACE' : 'HACKATHON DETAILS'} title={event.name} subtitle={event.description} refresh={load} />
    <Card className="event-detail">
      <div className="event-banner">
        <span className="event-symbol">✳</span>
        <span className={`status ${event.joined ? 'joined' : ''}`}>{event.status === 'open' ? 'Registration open' : event.status}</span>
      </div>
      <div className="event-meta">
        <span>Participants: {event.participantCount}</span>
        <span>Teams: {event.teamCount}</span>
        <span>Team size: {event.minTeamSize}–{event.maxTeamSize}</span>
        <span>Waiting for a team: {event.waitingCount}</span>
      </div>
      <div className="results-box">
        <h3>Prize pool</h3>
        <p>1st ₹{event.prizePool?.first || 0} · 2nd ₹{event.prizePool?.second || 0} · 3rd ₹{event.prizePool?.third || 0}</p>
      </div>
      <div className="results-box">
        <h3>Required skills</h3>
        <p>{event.requiredSkills?.length ? event.requiredSkills.join(' · ') : 'No specific skills required'}</p>
      </div>
      {!organizer && !event.joined && event.status === 'open' && <Button disabled={!event.eligible} onClick={() => send(`/hackathons/${event.id}/join`, { method: 'POST' })}>
        {event.eligible ? 'Register & get a team' : 'Your skill does not match this event'}
      </Button>}
      {event.joined && <p className="team-note">{event.teamName ? `Your assigned team is ${event.teamName}.` : 'You are registered; your team assignment is pending.'}</p>}
    </Card>

    <Card>
      <h2>{organizer ? 'Event teams' : 'Your teammates'}</h2>
      {organizer
        ? (event.teamMembers || []).map(team => <div className="team-line event-team" key={team.id}>
          <strong>{team.name}</strong><span>{team.members?.length || 0}/{team.maxSize}</span>
          <div className="event-team-members">{(team.members || []).map(member => <p className="event-team-member" key={member.id || member.email}>
            {member.name} · {member.skill || 'General'}
          </p>)}</div>
        </div>)
        : (event.teamMembers || []).map((member, index) => <p className="team-line" key={`${member.name}-${index}`}>
          <strong>{member.name}{member.email === user.email ? ' (You)' : ''}</strong><span className="tag">{member.skill || 'General'}</span>
        </p>)}
      {!organizer && !event.teamMembers?.length && <Empty>Join the event to see your assigned teammates.</Empty>}
      {organizer && !event.teamMembers?.length && <Empty>No teams have been created for this event yet.</Empty>}
      {organizer && event.waitingStudents?.length > 0 && <div className="waiting-students">
        <h3>Waiting for team assignment</h3>
        {event.waitingStudents.map(student => <p className="event-team-member" key={student.id}>
          {student.name} · {student.skill}{student.removedFromTeam ? ' · removed from team' : ''}
        </p>)}
      </div>}
    </Card>

    {event.results?.length > 0 && <Card>
      <h2>Final results</h2>
      {event.results.map(result => <div className="results-box" key={result.rank}>
        <strong>{result.rank}{result.rank === 1 ? 'st' : result.rank === 2 ? 'nd' : 'rd'} place · {result.teamName}</strong>
        <p>Prize: ₹{result.prizeAmount}</p>
        <p>{(result.members || []).map(member => `${member.name} (${member.skill || 'General'})`).join(' · ')}</p>
      </div>)}
    </Card>}

    <button className="outline" onClick={() => onNavigate('hackathons')}>← Back to hackathons</button>
  </section>;
}
