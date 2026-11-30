import React, { useState } from 'react';
import { Send, Download, QrCode, Plus, ArrowUpRight, ArrowDownLeft, Shield, Lock, CreditCard } from 'lucide-react';
import SanctuaryBottomNav from './SanctuaryBottomNav';
import './WalletView.css';

const TRANSACTIONS = [
  {
    id: 'tx_1',
    name: 'Davies',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
    type: 'sent',
    amount: '-$120.00',
    desc: 'UI/UX Design Asset Commission',
    time: 'Today, 2:45 PM'
  },
  {
    id: 'tx_2',
    name: 'Sarah Rollins',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
    type: 'received',
    amount: '+$450.00',
    desc: 'Peer Sovereign Settlement',
    time: 'Yesterday, 6:12 PM'
  },
  {
    id: 'tx_3',
    name: 'Peak Seekers DAO',
    avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=100',
    type: 'received',
    amount: '+$1,200.00',
    desc: 'Community Bounty Reward #84',
    time: 'Nov 3, 10:15 AM'
  }
];

export default function WalletView({ onChangeTab }) {
  const [balance, setBalance] = useState('14,850.00');

  return (
    <div className="wallet-view-root">
      {/* 1. Hero Balance Card (Screen 13) */}
      <div className="wallet-hero-card">
        <div className="wallet-card-top">
          <div className="vault-e2ee-badge">
            <Lock size={12} />
            <span>Zero-Knowledge Sovereign Vault</span>
          </div>
          <span className="card-currency-tag">SOV • USD</span>
        </div>

        <div className="balance-lockup">
          <span className="balance-currency-symbol">$</span>
          <h2 className="balance-numeric">{balance}</h2>
        </div>
        <span className="balance-crypto-equiv">≈ 0.285 BTC • 42.8 XMR Private</span>

        {/* Quick Actions Bar */}
        <div className="wallet-actions-row">
          <button className="wallet-act-btn" onClick={() => alert('Send Sovereign Cash: Encrypted P2P Payment')}>
            <ArrowUpRight size={18} />
            <span>Send</span>
          </button>
          <button className="wallet-act-btn" onClick={() => alert('Request Encrypted Payment')}>
            <ArrowDownLeft size={18} />
            <span>Request</span>
          </button>
          <button className="wallet-act-btn" onClick={() => alert('Scan Payment QR')}>
            <QrCode size={18} />
            <span>Scan QR</span>
          </button>
          <button className="wallet-act-btn" onClick={() => alert('Top Up Wallet')}>
            <Plus size={18} />
            <span>Top Up</span>
          </button>
        </div>
      </div>

      {/* 2. Horizontal Currency Cards */}
      <div className="currency-cards-scroll">
        <div className="currency-mini-card card-sov">
          <span className="curr-icon">🛡️</span>
          <span className="curr-name">Sovereign Vault</span>
          <span className="curr-balance">$10,400.00</span>
        </div>
        <div className="currency-mini-card">
          <span className="curr-icon">⚡</span>
          <span className="curr-name">Bitcoin Lightning</span>
          <span className="curr-balance">0.082 BTC</span>
        </div>
        <div className="currency-mini-card">
          <span className="curr-icon">🕶️</span>
          <span className="curr-name">Monero Stealth</span>
          <span className="curr-balance">32.4 XMR</span>
        </div>
      </div>

      {/* 3. Transaction History Ledger */}
      <div className="transactions-ledger-box">
        <div className="ledger-header">
          <h3 className="ledger-title">Recent Transactions</h3>
          <span className="ledger-subtitle">End-to-end encrypted ledger</span>
        </div>

        <div className="tx-list">
          {TRANSACTIONS.map((tx) => (
            <div key={tx.id} className="tx-row">
              <img src={tx.avatar} alt={tx.name} className="tx-avatar" />
              <div className="tx-info-mid">
                <span className="tx-name">{tx.name}</span>
                <span className="tx-desc">{tx.desc}</span>
                <span className="tx-time">{tx.time}</span>
              </div>
              <span className={`tx-amount ${tx.type === 'received' ? 'amount-green' : 'amount-red'}`}>
                {tx.amount}
              </span>
            </div>
          ))}
        </div>
      </div>

      <SanctuaryBottomNav activeTab="wallet" onChangeTab={onChangeTab} />
    </div>
  );
}
