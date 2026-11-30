import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import InstallPage from './components/InstallPage.jsx'
import LandingPage from './components/LandingPage.jsx'
import SanctuaryConstitution from './components/SanctuaryConstitution.jsx'
import PrivacyPolicy from './components/PrivacyPolicy.jsx'
import CookiePolicy from './components/CookiePolicy.jsx'
import CookieBanner from './components/CookieBanner.jsx'
import { sovereignDB } from './utils/sovereignDatabase'
import { chatDB } from './utils/chatDatabase'
import { voiceRecorder } from './utils/voiceRecorder'
import { cameraCallEngine } from './utils/cameraCallEngine'
import { ultraVault } from './utils/ultraVault'
import './index.css'

if (typeof window !== 'undefined') {
  window.sovereignDB = sovereignDB;
  window.chatDB = chatDB;
  window.voiceRecorder = voiceRecorder;
  window.cameraCallEngine = cameraCallEngine;
  window.ultraVault = ultraVault;
}

const path = window.location.pathname;

let ComponentToRender = App;
if (path === '/install' || path === '/download') {
  ComponentToRender = InstallPage;
} else if (path === '/constitution' || path === '/laws') {
  ComponentToRender = SanctuaryConstitution;
} else if (path === '/privacy' || path === '/privacy.html') {
  ComponentToRender = PrivacyPolicy;
} else if (path === '/cookies' || path === '/cookies.html') {
  ComponentToRender = CookiePolicy;
} else if (path === '/landing' || path === '/about') {
  ComponentToRender = LandingPage;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ComponentToRender />
  </React.StrictMode>,
)
