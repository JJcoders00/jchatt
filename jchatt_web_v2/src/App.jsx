/**
 * JCHATT MASTER APPLICATION ROOT
 * Production-Grade Human-Centric Messaging Platform
 * JJ CODERS (jjcoders.com)
 */
import React from 'react';
import JchattMasterApp from './components/chat/JchattMasterApp';

export default function App() {
  return (
    <div className="jchatt-universe-root" style={{ width: '100vw', height: '100vh', margin: 0, padding: 0 }}>
      <JchattMasterApp />
    </div>
  );
}
