import { createContext, useContext, useEffect, useRef } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import axios from 'axios';
import { useUserContext } from './userContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { userCtx } = useUserContext();
  const { getAccessTokenSilently } = useAuth0();
  const socketRef = useRef(null);
  const listenersRef = useRef({});

  // Important: build event queuing system.
  // Make event constants to avoid typos.
  // Guard against unknown events.
  // Prevents errors if no one is listening.

  useEffect(() => {
    console.log('about to connect to socket?????????????');
    if (!userCtx?._id) return;

    let active = true;
    let ws;

    const connectSocket = async () => {
      try {
        const socketServiceUrl =
          import.meta.env.VITE_SOCKET_SERVICE_URL ||
          (import.meta.env.DEV ? 'ws://localhost:4001' : null);

        if (!socketServiceUrl) {
          console.error('Socket Service URL is not configured.');
          return;
        }

        const token = await getAccessTokenSilently({
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
        });
        const apiUrl =
          import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
        const response = await axios.post(
          `${apiUrl}/socket/connection-ticket`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!active) return;

        ws = new WebSocket(
          `${socketServiceUrl}/ws?ticket=${encodeURIComponent(response.data.ticket)}`
        );
        socketRef.current = ws;

        ws.onopen = () => {
          console.log('Socket connected___________________________________');
        };

        ws.onclose = () => {
          console.log('Socket disconnected');
        };

        ws.onmessage = (event) => {
          console.log('New message', event.data);
          console.log(typeof event.data);

          let data;

          try {
            data = JSON.parse(event.data);
          } catch (err) {
            console.error('JSON parse failed:', err);
            console.log('Raw socket message:', event.data);
            return;
          }

          const eventType = data.eventType || data.event;
          console.log('done 1');

          const payload = data.payload;

          console.log('done 2');

          const listeners = listenersRef.current[eventType];

          console.log('____________', listeners);

          if (!listeners) return;

          listeners.forEach((cb) => cb(payload));
        };
      } catch (error) {
        console.error('Socket connection failed:', error);
      }
    };

    connectSocket();

    return () => {
      active = false;
      ws?.close();
    };
  }, [userCtx?._id, getAccessTokenSilently]);

  const subscribe = (event, callback) => {
    if (!listenersRef.current[event]) {
      listenersRef.current[event] = [];
    }

    listenersRef.current[event].push(callback);

    return () => {
      listenersRef.current[event] = listenersRef.current[event].filter(
        (cb) => cb !== callback
      );
    };
  };

  return (
    <SocketContext.Provider
      value={{
        socket: socketRef.current,
        subscribe,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
