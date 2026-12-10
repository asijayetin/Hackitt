import { api, json } from '../apiClient.js';
import useWorkspaceData from '../hooks/useWorkspaceData.js';
import { Button, Card, Field, Heading, skills } from '../components/WorkspaceUI.jsx';

export default function ProfilePage({ user, onNotice }) {
  const { profile, setProfile, load, send } = useWorkspaceData('profile', user, onNotice);

  const deleteAccount = async () => {
    if (!confirm('Permanently delete your account?')) return;
    try {
      await api('/auth/profile', { method: 'DELETE' });
      sessionStorage.clear();
      location.hash = 'home';
      location.reload();
    } catch (error) {
      onNotice(error.message);
    }
  };

  return <section className="content">
    <Heading eyebrow="YOUR ACCOUNT" title="Profile settings" subtitle="Keep your account details up to date." refresh={load} />
    <Card>
      <form className="workspace-form" onSubmit={async event => {
        event.preventDefault();
        const body = Object.fromEntries(new FormData(event.currentTarget));
        const result = await send('/auth/profile', json('PUT', body));
        if (result?.user) setProfile(result.user);
      }}>
        <div className="profile-badge">{(profile?.firstName?.[0] || 'H') + (profile?.lastName?.[0] || '')}</div>
        <div className="workspace-grid">
          <Field label="First name" name="firstName" defaultValue={profile?.firstName} required />
          <Field label="Last name" name="lastName" defaultValue={profile?.lastName} required />
          <Field label="Email" name="email" type="email" defaultValue={profile?.email} required />
          {user.role === 'student' && <label className="workspace-field">Skill
            <select name="skill" defaultValue={profile?.skill || 'General'}>
              {skills.map(skill => <option key={skill}>{skill}</option>)}
            </select>
          </label>}
        </div>
        <Button>Save profile</Button>
      </form>

      <div className="danger-zone">
        <h3>Delete account</h3>
        <p>This permanently deletes your account and associated participant data. Organizers must delete their hackathons first.</p>
        <button className="danger" onClick={deleteAccount}>Delete my account</button>
      </div>
    </Card>
  </section>;
}
