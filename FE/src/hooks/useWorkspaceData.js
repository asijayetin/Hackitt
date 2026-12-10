import { useCallback, useEffect, useState } from 'react';
import { api } from '../apiClient.js';

export default function useWorkspaceData(section, user, onNotice, resourceId) {
  const [data, setData] = useState([]);
  const [profile, setProfile] = useState(user);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      if (section === 'event-details') {
        if (!resourceId) throw new Error('Choose a hackathon to view its details.');
        setData(await api(`/hackathons/${resourceId}`));
      } else if (section === 'profile') {
        const result = await api('/auth/profile');
        setProfile(result.user);
      } else if (section === 'participants') {
        setData(await api('/participants'));
      } else if (section === 'teams') {
        const [source, requests] = user.role === 'organizer'
          ? await Promise.all([api('/teams'), api('/team-change-requests')])
          : await Promise.all([api('/hackathons'), api('/team-change-requests/mine')]);

        setData({
          teams: user.role === 'organizer' ? source : [],
          events: user.role === 'student' ? source : [],
          requests: Array.isArray(requests) ? requests : (requests ? [requests] : []),
        });
      } else {
        const events = await api('/hackathons');
        if (section === 'dashboard' && user.role === 'organizer') {
          const requests = await api('/team-change-requests').catch(() => []);
          setData({ events, pendingRequests: requests.filter(request => request.status === 'pending').length });
        } else {
          setData(events);
        }
      }
    } catch (error) {
      onNotice(error.message);
    } finally {
      setBusy(false);
    }
  }, [section, user.role, onNotice, resourceId]);

  useEffect(() => { load(); }, [load]);

  const send = async (path, options, success) => {
    try {
      const result = await api(path, options);
      onNotice(result?.message || success || 'Saved successfully');
      await load();
      return result;
    } catch (error) {
      onNotice(error.message);
      return null;
    }
  };

  return { data, profile, setProfile, busy, load, send };
}
