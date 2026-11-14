import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { StudySession } from '@shared/types';
import { notifyStudySessionChanged } from '../../utils/studySession';

function liveElapsed(session: StudySession): number {
  const raw = Math.floor((Date.now() - Date.parse(session.started_at)) / 1000);
  let paused = session.paused_seconds;
  if (session.is_paused && session.pause_started_at) {
    paused += Math.max(0, Math.floor((Date.now() - Date.parse(session.pause_started_at)) / 1000));
  }
  return Math.max(0, raw - paused);
}

export function StudyBar() {
  const navigate = useNavigate();
  const [active, setActive] = useState<StudySession | null>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const load = () => window.api.sessions.active().then(setActive);
    void load();
    const onChange = () => { void load(); };
    window.addEventListener('study-session-changed', onChange);
    const t = setInterval(load, 8000);
    return () => {
      clearInterval(t);
      window.removeEventListener('study-session-changed', onChange);
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    const tick = () => setElapsed(liveElapsed(active));
    tick();
    const i = setInterval(tick, 1000);
    return () => clearInterval(i);
  }, [active]);

  if (!active) return null;
  const m = Math.floor(elapsed / 60);
  const s = elapsed % 60;

  return (
    <div className="study-bar">
      <button onClick={() => navigate('/study')}>
        Studying{active.title ? `: ${active.title}` : ''}
        {active.is_paused ? ' (paused)' : ''} · {m}:{String(s).padStart(2, '0')}
      </button>
      <div style={{ display: 'flex', gap: 6 }}>
        {active.is_paused ? (
          <button className="btn btn-sm btn-secondary" onClick={async () => {
            const next = await window.api.sessions.resume(active.id);
            setActive(next);
            notifyStudySessionChanged();
          }}>Resume</button>
        ) : (
          <button className="btn btn-sm btn-secondary" onClick={async () => {
            const next = await window.api.sessions.pause(active.id);
            setActive(next);
            notifyStudySessionChanged();
          }}>Pause</button>
        )}
        <button className="btn btn-sm btn-secondary" onClick={async () => {
          await window.api.sessions.stop(active.id);
          setActive(null);
          notifyStudySessionChanged();
        }}>Stop</button>
      </div>
    </div>
  );
}
