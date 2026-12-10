import { useState } from 'react';
import { json } from '../apiClient.js';
import useWorkspaceData from '../hooks/useWorkspaceData.js';
import { Button, Card, Empty, Field, Heading, Loading } from '../components/WorkspaceUI.jsx';

export default function EventsPage({ section, user, onNotice, onNavigate }) {
  const { data, busy, load, send } = useWorkspaceData(section, user, onNotice);
  const [eventFilter, setEventFilter] = useState('all');
  const organizer = user.role === 'organizer';
  const events = Array.isArray(data) ? data : (data.events || []);
  const joined = events.filter(event => event.joined);
  const open = events.filter(event => event.status === 'open');

  const filteredEvents = events.filter(event =>
    (section !== 'history' || event.joined) &&
    (!organizer && (section === 'dashboard' || section === 'hackathons')
      ? eventFilter === 'joined' ? event.joined : eventFilter === 'available' ? !event.joined && event.status === 'open' : true
      : true),
  );
  const teamTotal = events.reduce((total, event) => total + (event.teamCount || 0), 0);
  const registrationTotal = events.reduce((total, event) => total + (event.participantCount || 0), 0);

  const title = section === 'dashboard'
    ? `Welcome, ${user.firstName}`
    : section === 'history' ? 'Hackathon history' : 'Hackathons';

  return <section className="content">
    <Heading
      eyebrow={section === 'dashboard' ? 'HACKITT WORKSPACE' : organizer ? 'ORGANIZER WORKSPACE' : 'STUDENT WORKSPACE'}
      title={title}
      subtitle={organizer ? 'Manage your events, participants, and team formation.' : 'Find an event, meet your team, and track your results.'}
      refresh={load}
    />

    {section === 'dashboard' && <>
      <div className="summary-grid">
        {(organizer
          ? [[registrationTotal, 'EVENT REGISTRATIONS'], [teamTotal, 'GENERATED EVENT TEAMS'], [open.length, 'OPEN HACKATHONS'], [data.pendingRequests || 0, 'PENDING TEAM REQUESTS']]
          : [[joined.length, 'JOINED HACKATHONS'], [open.length, 'OPEN HACKATHONS'], [joined.filter(event => event.teamName).length, 'TEAMS ASSIGNED']]
        ).map(([value, label]) => <Card key={label}>
          <p className="eyebrow">{label}</p><strong className="summary-value">{value}</strong>
        </Card>)}
      </div>
      <div className="quick-links">
        {(organizer
          ? [['hackathons', 'Manage hackathons'], ['participants', 'View participants'], ['teams', 'Teams & requests'], ['profile', 'My profile']]
          : [['hackathons', 'Browse hackathons'], ['teams', 'View my team'], ['history', 'Hackathon history'], ['profile', 'My profile']]
        ).map(([target, label]) => <button type="button" className="quick-link" onClick={() => onNavigate(target)} key={target}>
          {label} <span>→</span>
        </button>)}
      </div>
    </>}

    {organizer && section === 'hackathons' && <CreateHackathonForm send={send} />}

    {!organizer && section !== 'history' && <>
      <p className="event-guidance">Each hackathon is a separate event. Joined events show your assigned team; join another event only if you want to participate in it.</p>
      <div className="event-filters">
        {[
          ['all', 'All events'],
          ['joined', 'My joined events'],
          ['available', 'Open to join'],
        ].map(([key, label]) => <button key={key} className={eventFilter === key ? 'active' : ''} aria-pressed={eventFilter === key} onClick={() => setEventFilter(key)}>
          {label}<span>{key === 'all' ? events.length : key === 'joined' ? joined.length : events.filter(event => !event.joined && event.status === 'open').length}</span>
        </button>)}
      </div>
    </>}

    {(section !== 'dashboard' || !organizer) && <div className="event-grid" aria-busy={busy}>
      {filteredEvents.map(event => <EventCard key={event.id} event={event} organizer={organizer} send={send} onNotice={onNotice} onNavigate={onNavigate} />)}
    </div>}
    {(section !== 'dashboard' || !organizer) && busy && !filteredEvents.length && <Loading>Loading events…</Loading>}
    {(section !== 'dashboard' || !organizer) && !busy && !filteredEvents.length && <Empty>
      {eventFilter === 'joined'
        ? 'You have not joined a hackathon yet.'
        : eventFilter === 'available'
          ? 'There are no new hackathons open to join right now.'
          : organizer ? 'Create your first hackathon above.' : 'No hackathons are available right now.'}
    </Empty>}
  </section>;
}

function CreateHackathonForm({ send }) {
  return <Card>
    <h2>Create a hackathon</h2>
    <form className="workspace-form" onSubmit={async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const values = new FormData(form);
      const body = Object.fromEntries(values);
      body.minTeamSize = Number(body.minTeamSize);
      body.maxTeamSize = Number(body.maxTeamSize);
      body.initialTeamCount = Number(body.initialTeamCount);
      body.prizePool = { first: Number(body.first), second: Number(body.second), third: Number(body.third) };
      body.requiredSkills = values.getAll('requiredSkills');
      const result = await send('/hackathons', json('POST', body));
      if (result) form.reset();
    }}>
      <div className="workspace-grid">
        <Field label="Hackathon name" name="name" required />
        <Field label="Description" name="description" required />
        <Field label="Minimum team size" name="minTeamSize" type="number" min="1" defaultValue="2" required />
        <Field label="Maximum team size" name="maxTeamSize" type="number" min="2" defaultValue="4" required />
        <Field label="Initial teams" name="initialTeamCount" type="number" min="1" defaultValue="3" />
        <Field label="First prize (₹)" name="first" type="number" min="0" defaultValue="0" />
        <Field label="Second prize (₹)" name="second" type="number" min="0" defaultValue="0" />
        <Field label="Third prize (₹)" name="third" type="number" min="0" defaultValue="0" />
      </div>
      <label className="workspace-field">Required skills
        <div className="skill-options">{['Frontend', 'Backend', 'Full Stack', 'UI/UX', 'AI/ML', 'Data Science', 'Mobile', 'DevOps'].map(skill => <label key={skill}>
          <input type="checkbox" name="requiredSkills" value={skill} />{skill}
        </label>)}</div>
      </label>
      <Button>Create hackathon</Button>
    </form>
  </Card>;
}

function EventCard({ event, organizer, send, onNotice, onNavigate }) {
  const teams = event.teamMembers || [];
  const [winners, setWinners] = useState(['', '', '']);

  const updateWinner = (index, teamId) => {
    setWinners(current => current.map((winner, position) => position === index ? teamId : winner));
  };

  const saveResults = () => {
    if (!winners[0]) return onNotice('Choose the first place team.');
    send(`/hackathons/${event.id}/results`, json('PATCH', { winners: winners.filter(Boolean).map(teamId => ({ teamId })) }));
  };

  return <Card className="event-detail">
    <div className="event-banner">
      <span className="event-symbol">✳</span>
      <span className={`status ${event.joined ? 'joined' : ''}`}>
        {event.joined ? event.teamName ? `Joined · ${event.teamName}` : 'Joined · team assignment pending' : event.status === 'open' ? 'Registration open' : event.status}
      </span>
    </div>
    <p className="eyebrow">{event.participantCount || 0} PARTICIPANTS · {event.teamCount || 0} TEAMS</p>
    <h2>{event.name}</h2>
    <button className="outline" onClick={() => onNavigate('event-details', { eventId: event.id })}>View full details</button>
    <p>{event.description}</p>
    <div className="event-meta">
      <span>Team size {event.minTeamSize}–{event.maxTeamSize}</span>
      <span>Prizes ₹{event.prizePool?.first || 0} / ₹{event.prizePool?.second || 0} / ₹{event.prizePool?.third || 0}</span>
    </div>
    {event.requiredSkills?.length > 0 && <p>Skills: {event.requiredSkills.join(', ')}</p>}

    {!organizer && <>
      {event.joined
        ? <p className="team-note">{event.teamName ? `Your assigned team is ${event.teamName}.` : 'You are registered; your team assignment is pending.'}</p>
        : event.status === 'open' && <Button disabled={!event.eligible} onClick={() => send(`/hackathons/${event.id}/join`, { method: 'POST' })}>
          {event.eligible ? 'Register & get a team' : 'Your skill does not match this event'}
        </Button>}
      {(event.teamMembers || []).map(member => <span className="tag" key={member.name}>{member.name} · {member.skill}</span>)}
      {(event.results || []).map(result => <div className="results-box" key={result.rank}>
        <strong>{result.rank}{result.rank === 1 ? 'st' : result.rank === 2 ? 'nd' : 'rd'} place · {result.teamName} · ₹{result.prizeAmount}</strong>
        <p>{(result.members || []).map(member => `${member.name} (${member.skill || 'General'})`).join(' · ')}</p>
      </div>)}
    </>}

    {organizer && <>
      <div className="team-list">
        {teams.map(team => <div className="team-line event-team" key={team.id}>
          <strong>{team.name}</strong><span>{team.members?.length || 0}/{team.maxSize}</span>
          {(team.members || []).length
            ? <div className="event-team-members">{team.members.map(member => <div className="event-team-member" key={member.id || member.email}>
              <span>{member.name} · {member.skill || 'General'}</span>
              {event.status !== 'completed' && member.id && <button className="danger" onClick={() => confirm(`Remove ${member.name} from ${team.name}? They will stay registered and wait for reassignment.`) && send(`/hackathons/${event.id}/teams/${team.id}/members/${member.id}`, { method: 'DELETE' })}>Remove from team</button>}
            </div>)}</div>
            : <p>No participants yet</p>}
        </div>)}
      </div>

      {event.waitingStudents?.length > 0 && <div className="waiting-students">
        <h3>Waiting for team reassignment</h3>
        {event.waitingStudents.map(student => <div className="event-team-member" key={student.id}>
          <span>{student.name} · {student.skill}{student.removedFromTeam ? ' · removed from team' : ''}</span>
          {event.status !== 'completed' && <button className="outline" onClick={() => send(`/hackathons/${event.id}/participants/${student.id}/reassign`, { method: 'POST' })}>Reassign to a team</button>}
        </div>)}
      </div>}

      {event.status !== 'completed' && <>
        <div className="inline-actions">
          <button className="outline" onClick={() => send(`/hackathons/${event.id}/status`, json('PATCH', { status: event.status === 'open' ? 'closed' : 'open' }))}>{event.status === 'open' ? 'Close' : 'Reopen'} registration</button>
          <button className="danger" onClick={() => confirm(`Delete ${event.name}?`) && send(`/hackathons/${event.id}`, { method: 'DELETE' })}>Delete event</button>
        </div>
        {event.status === 'open' && <form className="inline-form" onSubmit={async formEvent => {
          formEvent.preventDefault();
          const form = formEvent.currentTarget;
          const values = new FormData(form);
          await send('/teams', json('POST', { name: values.get('name'), maxSize: Number(values.get('maxSize')), hackathonId: event.id }));
          form.reset();
        }}>
          <Field label="Add event team" name="name" required />
          <Field label="Capacity" name="maxSize" type="number" min="2" max={event.maxTeamSize} defaultValue={event.maxTeamSize} />
          <Button>Add team</Button>
        </form>}
        {event.status === 'closed' && teams.length > 0 && <div className="results-box">
          <h3>Finish event and select winners</h3>
          {winners.map((winner, index) => <label className="workspace-field" key={index}>
            {['First', 'Second', 'Third'][index]} place
            <select value={winner} onChange={event => updateWinner(index, event.target.value)}>
              <option value="">{index === 0 ? 'Choose a team' : 'No prize'}</option>
              {teams.filter(team => !winners.includes(team.id) || winner === team.id).map(team => <option key={team.id} value={team.id}>{team.name}</option>)}
            </select>
          </label>)}
          <Button onClick={saveResults}>Save results</Button>
        </div>}
      </>}
      {event.status === 'completed' && <div className="results-box">
        <h3>Final results</h3>
        {(event.results || []).map(result => <p key={result.rank}>{result.rank} place · {result.teamName} · ₹{result.prizeAmount}</p>)}
      </div>}
    </>}
  </Card>;
}
