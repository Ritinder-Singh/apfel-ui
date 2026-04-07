import { useState, useEffect, useRef } from 'react';

export function useConnection(serverUrl) {
  const [status, setStatus] = useState('checking'); // 'checking' | 'connected' | 'disconnected'
  const intervalRef = useRef(null);

  const check = async (url) => {
    try {
      const res = await fetch(`${url}/health`, { signal: AbortSignal.timeout(4000) });
      setStatus(res.ok ? 'connected' : 'disconnected');
    } catch {
      setStatus('disconnected');
    }
  };

  useEffect(() => {
    check(serverUrl);
    intervalRef.current = setInterval(() => check(serverUrl), 30000);
    return () => clearInterval(intervalRef.current);
  }, [serverUrl]);

  return status;
}
