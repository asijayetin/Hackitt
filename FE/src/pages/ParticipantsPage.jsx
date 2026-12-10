import { useState } from 'react';
import { json } from '../apiClient.js';
import useWorkspaceData from '../hooks/useWorkspaceData.js';
import { Button, Card, Empty, Field, Heading, Loading, skills } from '../components/WorkspaceUI.jsx';

export default function ParticipantsPage({ user, onNotice, onNavigate }) {
  const { data, busy, load, send } = useWorkspaceData('participants', user, onNotice);
  const [query, setQuery] = useState('');
  const participants = Array.isArray(data) ? data : [];
  const filtered = participants.filter(person =>
    `${person.name} ${person.email} ${person.skill}`.toLowerCase().includes(query.toLowerCase()),
  );

  return <section className="content">
    <Heading eyebrow="ORGANIZER WORKSPACE" title="Participants" subtitle={`${participants.length} registered students`} refresh={load} />

    <Card>
      <h2>Add a student participant</h2>
      <form className="workspace-form" onSubmit={async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const result = await send('/participants', json('POST', Object.fromEntries(new FormData(form).entries())));
        if (result) form.reset();
      }}>
        <div className="workspace-grid">
          <Field label="First name" name="firstName" required />
          <Field label="Last name" name="lastName" required />
          <Field label="Email" name="email" type="email" required />
          <Field label="Temporary password" name="password" type="password" minLength="6" required />
          <label className="workspace-field">Skill
            <select name="skill">{skills.map(skill => <option key={skill}>{skill}</option>)}</select>
          </label>
        </div>
        <Button>Add participant</Button>
      </form>
    </Card>

    {busy && !participants.length && <Loading>Loading participants…</Loading>}
    <label className="search-field">Search participants
      <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Name, email, or skill" />
    </label>
    <div className="workspace-list">
      {filtered.map(person => <Card key={person.id}>
        <div className="participant-row">
          <div><h3>{person.name}</h3><p>{person.email}</p><span className="tag">{person.skill}</span></div>
          <button className="danger" onClick={() => confirm(`Delete ${person.name}?`) && send(`/participants/${person.id}`, { method: 'DELETE' })}>Remove</button>
        </div>
      </Card>)}
    </div>
    {!busy && !participants.length && <Empty>No students are registered yet.</Empty>}
    {!busy && participants.length > 0 && !filtered.length && <Empty>No participants match your search.</Empty>}
  </section>;
}
