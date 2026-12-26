import React from 'react';
import { useTrafficData } from './useTrafficData';
import { TrafficContext } from './useTraffic';

export function TrafficProvider({ role, children }) {
  const value = useTrafficData(role);
  return <TrafficContext.Provider value={value}>{children}</TrafficContext.Provider>;
}
