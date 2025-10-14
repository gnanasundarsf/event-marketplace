"use client";
import { useEffect } from "react";

export default function ServiceReloadOnBroadcast() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (typeof (window as any).BroadcastChannel === 'undefined') return;

    const bc = new BroadcastChannel('services');
    const onMessage = (ev: MessageEvent) => {
      try {
        const data = ev.data;
        if (data?.type === 'service-created') {
          // Reload to pick up new service in server-rendered pages
          window.location.reload();
        }
      } catch (err) {
        console.error('Error handling service broadcast', err);
      }
    };
    bc.addEventListener('message', onMessage);
    return () => {
      bc.removeEventListener('message', onMessage);
      bc.close();
    };
  }, []);

  return null;
}
