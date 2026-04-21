import React from 'react';
import SynergyLabDashboard from './SynergyLabDashboard.jsx';
import PublicIntakePage from './PublicIntakePage.jsx';

function resolvePublicIntakeToken() {
  if (typeof window === 'undefined') return null;
  const match = window.location.pathname.match(/(?:^|\/)public\/intake\/([^/]+)\/?$/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export default function App() {
  const publicIntakeToken = resolvePublicIntakeToken();
  if (publicIntakeToken) {
    return <PublicIntakePage token={publicIntakeToken} />;
  }
  return <SynergyLabDashboard />;
}
