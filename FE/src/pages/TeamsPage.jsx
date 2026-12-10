import { useState } from 'react';
import { json } from '../apiClient.js';
import useWorkspaceData from '../hooks/useWorkspaceData.js';
import { Button, Card, Empty, Heading } from '../components/WorkspaceUI.jsx';

export default function TeamsPage({ user, onNotice, onNavigate }) {
  const { data, load, send } = useWorkspaceData('teams', user, onNotice);
  const [size, setSize] = useState(4);
  const [count, setCount] = useState(3);
  const [csv, setCsv] = useState([]);
  const organizer = user.role === 'organizer';
  const teams = data.teams || [];
  const requests = data.requests || [];
  const events = data.events || [];
  const assigned = events.filter(event => event.joined && event.teamName);

  const downloadCsv = () => {
    const rows = [
      ['Hackathon', 'Team', 'Name', 'Skill'],
      ...csv.flatMap(team => (team.members || []).map(member => [team.hackathon || '', team.name, member.name, member.skill || 'General'])),
    ];
    const content = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hackitt-teams.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const generateTeams = async () => {
    const result = await send('/teams/generate', json('POST', { teamSize: Number(size), teamCount: Number(count) }));
    if (result?.teams) setCsv(result.teams);
  };

  return <section className="content">
    <Heading
      eyebrow={organizer ? 'ORGANIZER WORKSPACE' : 'STUDENT WORKSPACE'}
      title={organizer ? 'Teams & change requests' : 'Your team'}
      subtitle={organizer ? 'Generate teams and review student requests.' : 'View your assigned event teams and request a change if needed.'}
      refresh={load}
    />

    {organizer ? <>
      <Card>
        <h2>Generate general teams</h2>
        <div className="inline-form">
          <label className="workspace-field">Team size
            <input type="number" min="2" max="10" value={size} onChange={event => setSize(event.target.value)} />
          </label>
          <label className="workspace-field">Team count
            <input type="number" min="1" max="20" value={count} onChange={event => setCount(event.target.value)} />
          </label>
          <Button onClick={generateTeams}>Generate teams</Button>
          {csv.length > 0 && <button className="outline" onClick={downloadCsv}>Download CSV</button>}
        </div>
        <p className="muted">These teams are for general participant assignment. Hackathon teams are managed inside each event.</p>
      </Card>

      <div className="workspace-list">
        {teams.map(team => <Card key={team._id}>
          <div className="participant-row">
            <div><h3>{team.name}</h3><p>{team.members?.length || 0} / {team.maxSize} members</p></div>
            <button className="danger" onClick={() => confirm(`Delete ${team.name}?`) && send(`/teams/${team._id}`, { method: 'DELETE' })}>Delete</button>
          </div>
          {(team.members || []).map(member => <p key={member.userId}>{member.name} · {member.skill || 'General'}</p>)}
        </Card>)}
      </div>
      {!teams.length && <Empty>No general teams have been created.</Empty>}

      <h2>Team change requests</h2>
      <div className="workspace-list">
        {requests.map(request => <Card key={request._id}>
          <div className="participant-row">
            <div>
              <h3>{request.studentName}</h3>
              <p>{request.studentEmail} · Current team: {request.currentTeamName}</p>
              <p>{request.reason}</p>
              <span className="tag">{request.status}{request.newTeamName ? ` · moved to ${request.newTeamName}` : ''}</span>
            </div>
            {request.status === 'pending' && <div className="inline-actions">
              <button className="primary" onClick={() => send(`/team-change-requests/${request._id}`, json('PATCH', { status: 'approved' }))}>Approve & move</button>
              <button className="danger" onClick={() => send(`/team-change-requests/${request._id}`, json('PATCH', { status: 'rejected' }))}>Reject</button>
            </div>}
          </div>
        </Card>)}
      </div>
      {!requests.length && <Empty>No team change requests.</Empty>}
    </> : <>
      <div className="workspace-list">
        {assigned.map(event => <Card key={event.id}>
          <p className="eyebrow">{event.name}</p>
          <h2>{event.teamName}</h2>
          <p>{event.teamMembers?.length || 0} members assigned</p>
          {(event.teamMembers || []).map((member, index) => <div className="team-line" key={`${member.name}-${index}`}>
            <strong>{member.name}{member.email === user.email ? ' (You)' : ''}</strong>
            <span className="tag">{member.skill || 'General'}</span>
          </div>)}
        </Card>)}
      </div>
      {!assigned.length && <Empty>Join an open hackathon to see your team assignment here.</Empty>}

      <Card>
        <h2>Team change request</h2>
        {requests[0] && <p className="tag">Latest request: {requests[0].status}{requests[0].newTeamName ? ` · moved to ${requests[0].newTeamName}` : ''}</p>}
        {requests[0]?.status === 'pending' ? <p>Your request is waiting for organizer review. Reason: {requests[0].reason}</p> : assigned.length ? <form className="workspace-form" onSubmit={event => {
          event.preventDefault();
          const reason = new FormData(event.currentTarget).get('reason');
          send('/team-change-requests', json('POST', { reason }));
          event.currentTarget.reset();
        }}>
          <label className="workspace-field">Why do you need a team change?
            <textarea name="reason" minLength="5" maxLength="300" required />
          </label>
          <Button>Send request</Button>
        </form> : <p>Join an event and get a team assigned before requesting a change.</p>}
      </Card>
    </>}
  </section>;
}
