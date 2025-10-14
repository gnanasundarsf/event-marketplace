"use client";
import dynamic from 'next/dynamic';
const ServiceReloadOnBroadcast = dynamic(() => import('./ServiceReloadOnBroadcast'), { ssr: false });

export default function ServiceReloadWrapper() {
  return <ServiceReloadOnBroadcast />;
}
