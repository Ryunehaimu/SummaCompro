'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const VISITOR_KEY = 'se_visitor_id';
const HEARTBEAT_MS = 60_000;

function getVisitorId(): string {
  let id = localStorage.getItem(VISITOR_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY, id);
  }
  return id;
}

export default function Tracker() {
  const pathname = usePathname();
  const lastTracked = useRef<string>('');

  const isPublic = pathname !== null && !pathname.startsWith('/admin');

  useEffect(() => {
    if (!isPublic || !pathname) return;
    if (lastTracked.current === pathname) return;
    lastTracked.current = pathname;

    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: pathname, visitorId: getVisitorId() }),
    }).catch(() => {});
  }, [pathname, isPublic]);

  useEffect(() => {
    if (!isPublic) return;

    const ping = () => {
      fetch('/api/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorId: getVisitorId() }),
        keepalive: true,
      }).catch(() => {});
    };

    ping();
    const interval = setInterval(ping, HEARTBEAT_MS);
    return () => clearInterval(interval);
  }, [isPublic]);

  return null;
}
