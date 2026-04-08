import { useState, useEffect, useRef, useCallback } from 'react';

export function useWebSocket(url) {
  const [streamData, setStreamData] = useState("");
  const [recommendations, setRecommendations] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState("");
  const wsRef = useRef(null);

  useEffect(() => {
    const ws = new WebSocket(url);
    
    ws.onopen = () => {
      console.log('WebSocket connected');
    };

    ws.onmessage = (event) => {
      try {
        // Try parsing JSON first
        const data = JSON.parse(event.data);
        if (data.event === "START_STREAM") {
          setIsStreaming(true);
          setStreamData("");
          setRecommendations([]);
          setError("");
        } else if (data.event === "END_STREAM") {
          setIsStreaming(false);
          setRecommendations(data.results);
        } else if (data.event === "ERROR") {
          setIsStreaming(false);
          setError(data.message);
        } else if (data.error) {
          setError(data.error);
        }
      } catch {
        // If it's not JSON, it's a chunk of the streaming response
        setStreamData(prev => prev + event.data);
      }
    };

    ws.onerror = () => {
      setError("WebSocket connection error.");
      setIsStreaming(false);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
    };

    wsRef.current = ws;

    return () => {
      ws.close();
    };
  }, [url]);

  const sendPayload = useCallback((payload) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    } else {
      setError("WebSocket is not connected.");
    }
  }, []);

  return { streamData, recommendations, isStreaming, error, sendPayload };
}
