import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { SOCKET_URL } from '../config';

const RealtimeContext = createContext(null);

export const RealtimeProvider = ({ children }) => {
  const [connected, setConnected] = useState(false);
  const listenersRef = useRef(new Map());
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket'],
      reconnectionAttempts: 5,
    });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('parking:update', (payload) => {
      const callbacks = listenersRef.current.get(String(payload?.parkingId)) || [];
      callbacks.forEach((cb) => cb(payload));
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const subscribe = useCallback((parkingId, callback) => {
    const key = String(parkingId);
    const list = listenersRef.current.get(key) || [];
    listenersRef.current.set(key, [...list, callback]);
    return () => {
      const cur = listenersRef.current.get(key) || [];
      listenersRef.current.set(
        key,
        cur.filter((cb) => cb !== callback)
      );
    };
  }, []);

  return (
    <RealtimeContext.Provider value={{ connected, subscribe }}>
      {children}
    </RealtimeContext.Provider>
  );
};

export const useRealtime = () => useContext(RealtimeContext);