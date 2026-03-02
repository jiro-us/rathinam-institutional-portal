import { useState, useEffect } from 'react';

export const useDatabase = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Database connection logic would go here
    // For now, just simulate connection
    setIsConnected(true);
  }, []);

  return { isConnected, error };
};
