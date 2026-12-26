import { createContext, useContext } from 'react';

export const TrafficContext = createContext(null);

export function useTraffic() {
  const context = useContext(TrafficContext);
  if (!context) {
    throw new Error('useTraffic must be used within TrafficProvider');
  }
  return context;
}
