import React, { useState, useEffect, useRef } from 'react';

function App() {
  const [latencyActive, setLatencyActive] = useState(false);
  const [crashActive, setCrashActive] = useState(false);
  const [spikeActive, setSpikeActive] = useState(false);
  
  // New States for Benchmarking Metrics
  const [metrics, setMetrics] = useState({ success: 0, failure: 0 });
  const [logs, setLogs] = useState([]);
  const terminalEndRef = useRef(null);

  useEffect(() => {
    let eventSource;
    try {
      eventSource = new EventSource("http://localhost:8080/api/simulator/stream");

      // 1. Listen to logs
      eventSource.addEventListener("log-event", (event) => {
        setLogs((prevLogs) => [...prevLogs, event.data]);
      });

      // 2. Listen to live metrics
      eventSource.addEventListener("metrics-event", (event) => {
        const data = JSON.parse(event.data);
        setMetrics(data);
      });

      eventSource.onerror = () => {
        console.log("Connecting to resilient backend stream...");
      };
    } catch (e) {
      console.error("SSE Connection Error", e);
    }

    return () => {
      if (eventSource) eventSource.close();
    };
  }, []);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const updateBackendConfig = async (updatedLatency, updatedCrash, updatedSpike) => {
    try {
      await fetch("http://localhost:8080/api/simulator/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latencyActive: updatedLatency,
          crashActive: updatedCrash,
          spikeActive: updatedSpike
        })
      });
    } catch (error) {
      console.error("CORS or Network Error:", error);
    }
  };

  const toggleLatency = () => {
    const nextState = !latencyActive;
    setLatencyActive(nextState);
    updateBackendConfig(nextState, crashActive, spikeActive);
  };

  const toggleCrash = () => {
    const nextState = !crashActive;
    setCrashActive(nextState);
    updateBackendConfig(latencyActive, nextState, spikeActive);
  };

  const toggleSpike = () => {
    const nextState = !spikeActive;
    setSpikeActive(nextState);
    updateBackendConfig(latencyActive, crashActive, nextState);
  };

  const clearTerminal = () => setLogs([]);

  // Calculate Success Rate
  const totalRequests = metrics.success + metrics.failure;
  const successRate = totalRequests === 0 ? 100 : ((metrics.success / totalRequests) * 100).toFixed(1);

  return (
    <div style={{ backgroundColor: '#0f172a', color: '#f8fafc', minHeight: '100vh', fontFamily: 'monospace', padding: '2rem' }}>
      <header style={{ borderBottom: '1px solid #334155', paddingBottom: '1rem', marginBottom: '2rem' }}>
        <h1 style={{ color: '#38bdf8', margin: 0 }}>⚡ RESILIFY // Chaos Engine Control</h1>
        <p style={{ color: '#94a3b8', marginTop: '0.5rem' }}>System Real-time Resiliency Score and Traffic Dashboard.</p>
      </header>

      {/* NEW: METRICS BENCHMARK BOARD */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ backgroundColor: '#020617', padding: '1rem', borderRadius: '6px', border: '1px solid #22c55e', textAlign: 'center' }}>
          <div style={{ color: '#22c55e', fontSize: '0.8rem', fontWeight: 'bold' }}>SUCCESS REQUESTS</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', marginTop: '0.5rem', color: '#4ade80' }}>{metrics.success}</div>
        </div>
        <div style={{ backgroundColor: '#020617', padding: '1rem', borderRadius: '6px', border: '1px solid #ef4444', textAlign: 'center' }}>
          <div style={{ color: '#ef4444', fontSize: '0.8rem', fontWeight: 'bold' }}>FAILED REQUESTS (CRASHED)</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', marginTop: '0.5rem', color: '#f87171' }}>{metrics.failure}</div>
        </div>
        <div style={{ backgroundColor: '#020617', padding: '1rem', borderRadius: '6px', border: '1px solid #38bdf8', textAlign: 'center' }}>
          <div style={{ color: '#38bdf8', fontSize: '0.8rem', fontWeight: 'bold' }}>SYSTEM AVAILABILITY RATE</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', marginTop: '0.5rem', color: successRate > 90 ? '#4ade80' : successRate > 50 ? '#fbbf24' : '#f87171' }}>{successRate}%</div>
        </div>
      </div>

      {/* Control Panel Switches */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ backgroundColor: '#1e293b', padding: '1.5rem', borderRadius: '8px', border: '1px solid #334155' }}>
          <h3>⏳ Inject Network Latency</h3>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Adds 500ms delay to core filter threads.</p>
          <button onClick={toggleLatency} style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: 'none', fontWeight: 'bold', cursor: 'pointer', backgroundColor: latencyActive ? '#ef4444' : '#10b981', color: 'white' }}>
            {latencyActive ? "STOP LATENCY (ON)" : "INJECT LATENCY (OFF)"}
          </button>
        </div>

        <div style={{ backgroundColor: '#1e293b', padding: '1.5rem', borderRadius: '8px', border: '1px solid #334155' }}>
          <h3>💥 Simulate Server Crash</h3>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Interceptor returns HTTP 500 State instantly.</p>
          <button onClick={toggleCrash} style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: 'none', fontWeight: 'bold', cursor: 'pointer', backgroundColor: crashActive ? '#ef4444' : '#10b981', color: 'white' }}>
            {crashActive ? "STOP CRASH (ON)" : "CRASH SERVER (OFF)"}
          </button>
        </div>

        <div style={{ backgroundColor: '#1e293b', padding: '1.5rem', borderRadius: '8px', border: '1px solid #334155' }}>
          <h3>⚡ Trigger Traffic Spike</h3>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Spawns parallel loops hammering target endpoints.</p>
          <button onClick={toggleSpike} style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: 'none', fontWeight: 'bold', cursor: 'pointer', backgroundColor: spikeActive ? '#ef4444' : '#10b981', color: 'white' }}>
            {spikeActive ? "STOP TRAFFIC LOOP (ON)" : "START SPIKE LOOP (OFF)"}
          </button>
        </div>
      </div>

      {/* Terminal Live Stream */}
      <div style={{ backgroundColor: '#020617', border: '1px solid #334155', borderRadius: '8px', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
          <span style={{ color: '#22c55e', fontWeight: 'bold' }}>📡 LIVE REAL-TIME TELEMETRY</span>
          <button onClick={clearTerminal} style={{ background: 'transparent', border: '1px solid #475569', color: '#94a3b8', padding: '0.25rem 0.75rem', borderRadius: '4px', cursor: 'pointer' }}>Clear</button>
        </div>
        
        <div style={{ height: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem', color: '#a7f3d0' }}>
          {logs.length === 0 ? (
            <span style={{ color: '#64748b' }}>[HEALTHY] System listening for chaos events...</span>
          ) : (
            logs.map((log, index) => (
              <div key={index} style={{ borderLeft: '3px solid #10b981', paddingLeft: '0.5rem', color: log.includes('BLOCKED') ? '#f87171' : log.includes('Delay') ? '#fbbf24' : '#a7f3d0' }}>
                {log}
              </div>
            ))
          )}
          <div ref={terminalEndRef} />
        </div>
      </div>
    </div>
  );
}

export default App;