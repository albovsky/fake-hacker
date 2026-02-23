import React from 'react';
import { AsciiBackground } from './AsciiBackground';

type Mode = 'typescript' | 'python' | 'locator' | 'pentagon';

export type ExecutionMethod = 'auto' | 'manual';

interface Props {
  onSelectMode: (mode: Mode) => void;
  executionMethod: ExecutionMethod;
  onSelectMethod: (method: ExecutionMethod) => void;
}

export const LandingPage: React.FC<Props> = ({ onSelectMode, executionMethod, onSelectMethod }) => {
  return (
    <div className="crt" style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', position: 'relative' }}>
      <AsciiBackground />

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '2rem', textShadow: '0 0 10px #0f0' }}>SYSTEM ACCESS TERMINAL</h1>

        <div style={{ marginBottom: '2rem', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span>EXECUTION ROUTINE: </span>
          <button
            onClick={() => onSelectMethod('auto')}
            style={{
              borderColor: executionMethod === 'auto' ? '#0f0' : '#050',
              color: executionMethod === 'auto' ? '#0f0' : '#050',
              backgroundColor: '#000'
            }}
          >
            [ AUTOMATIC ]
          </button>
          <button
            onClick={() => onSelectMethod('manual')}
            style={{
              borderColor: executionMethod === 'manual' ? '#0f0' : '#050',
              color: executionMethod === 'manual' ? '#0f0' : '#050',
              backgroundColor: '#000'
            }}
          >
            [ MANUAL OVERRIDE ]
          </button>
        </div>

        <p style={{ marginBottom: '2rem', fontSize: '1.2rem', backgroundColor: '#000', padding: '0 5px' }}>SELECT PROTOCOL TO INITIATE UPLINK</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '300px' }}>
          <button style={{ backgroundColor: '#000' }} onClick={() => onSelectMode('pentagon')}>[ BREACH PENTAGON FIREWALL ]</button>
          <button style={{ backgroundColor: '#000' }} onClick={() => onSelectMode('locator')}>[ SATELLITE LOCATOR UPLINK ]</button>
          <button style={{ backgroundColor: '#000' }} onClick={() => onSelectMode('typescript')}>[ INJECT TYPESCRIPT PAYLOAD ]</button>
          <button style={{ backgroundColor: '#000' }} onClick={() => onSelectMode('python')}>[ RUN PYTHON OVERRIDE ]</button>
        </div>
      </div>
    </div>
  );
};
