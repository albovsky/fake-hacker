import { useState, useEffect } from 'react';
import { LandingPage } from './LandingPage';
import type { ExecutionMethod } from './LandingPage';
import { Terminal } from './Terminal';
import { CpuWidget, RamWidget, NetworkWidget, ProcessWidget, DataUsageWidget, SystemStatusWidget, CryptoMiningWidget, SequenceWidget } from './Widgets';
import './index.css';

export type Mode = 'typescript' | 'python' | 'locator' | 'pentagon' | null;

function App() {
  const [mode, setMode] = useState<Mode>(null);
  const [executionMethod, setExecutionMethod] = useState<ExecutionMethod>('manual');
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [alertLevel, setAlertLevel] = useState<'info' | 'danger'>('danger');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusLevel, setStatusLevel] = useState<'info' | 'danger' | 'normal'>('normal');

  useEffect(() => {
    const handleAlert = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setAlertMessage(detail.message);
      setAlertLevel(detail.level || 'danger');
    };
    const handleStatus = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setStatusMessage(detail.message);
      setStatusLevel(detail.level || 'normal');
    };
    window.addEventListener('ALERT_STATUS', handleAlert);
    window.addEventListener('STATUS_UPDATE', handleStatus);
    return () => {
      window.removeEventListener('ALERT_STATUS', handleAlert);
      window.removeEventListener('STATUS_UPDATE', handleStatus);
    };
  }, []);

  return (
    <div style={{ height: '100vh', width: '100vw' }}>
      {!mode ? (
        <LandingPage onSelectMode={setMode} executionMethod={executionMethod} onSelectMethod={setExecutionMethod} />
      ) : (
        <div className="crt" style={{ height: '100%', padding: '20px', boxSizing: 'border-box', position: 'relative' }}>
          <div style={{ position: 'absolute', top: 5, left: 0, right: 0, zIndex: 10, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '0 20px' }}>
            {alertMessage ? (
              <span className={`uplink-status ${alertLevel === 'info' ? 'uplink-info' : 'uplink-alert'}`} style={{ fontSize: '1rem', backgroundColor: '#000', padding: '0 8px' }}>
                ⚠ {alertMessage} ⚠
              </span>
            ) : (
              <span className={`uplink-status ${statusLevel === 'info' ? 'uplink-info' : ''}`} style={{ fontSize: '1rem', textShadow: statusLevel === 'info' ? undefined : '0 0 5px var(--primary-color)', backgroundColor: '#000', padding: '0 5px' }}>
                {statusMessage || `${mode.toUpperCase()} UPLINK ESTABLISHED...`}
              </span>
            )}
            <button
              style={{ padding: '2px 8px', fontSize: '0.9rem', position: 'absolute', right: '20px' }}
              onClick={() => {
                setMode(null);
                document.body.classList.remove('danger-mode', 'glitch-mode');
              }}
            >
              [ ABORT ]
            </button>
          </div>

          <div className="dashboard-grid" style={{ paddingTop: '20px' }}>
            {/* Left Sidebar */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minHeight: 0 }}>
              <SequenceWidget />
              <CpuWidget />
              <RamWidget />
              <DataUsageWidget />
            </div>

            {/* Center Main Content */}
            <div className="main-terminal">
              <Terminal mode={mode} executionMethod={executionMethod} />
            </div>

            {/* Right Sidebar */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minHeight: 0 }}>
              <SystemStatusWidget />
              <NetworkWidget />
              <ProcessWidget />
              <CryptoMiningWidget />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
