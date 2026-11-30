(function (global) {
  'use strict';

  var DUO_CSS = `:root {
      --lime: #58cc02;
      --lime-dark: #46a302;
      --lime-light: #f1fae5;
      --blue: #1cb0f6;
      --blue-dark: #1899d6;
      --blue-light: #ddf4ff;
      --yellow: #ffc800;
      --yellow-dark: #e5a500;
      --yellow-light: #fff9e6;
      --coral: #ff4b4b;
      --coral-dark: #d93838;
      --purple: #ce82ff;
      --purple-dark: #a85cd8;
      --ink: #0a2230;
      --ink-muted: #546e7a;
      --surface: #ffffff;
      --paper: #f7fbfd;
      --line: #e2edf3;
      --line-dark: #c8dce8;
      --radius-sm: 14px;
      --radius: 22px;
      --radius-lg: 32px;
      --font-display: "Baloo 2", "Sora", -apple-system, sans-serif;
      --font-body: "Nunito", system-ui, -apple-system, sans-serif;
    }

    *, *::before, *::after { box-sizing: border-box; }
    [hidden] { display: none !important; }
    html { scroll-behavior: smooth; scroll-padding-top: 100px; }
    body {
      margin: 0;
      color: var(--ink);
      background: #ffffff;
      font-family: var(--font-body);
      font-size: 17px;
      font-weight: 600;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
    }
    body.modal-open, body.menu-open { overflow: hidden; }
    ::selection { background: #bdf39b; color: var(--ink); }
    img, svg { display: block; max-width: 100%; }
    button, input, select, textarea { font: inherit; }
    button, a { -webkit-tap-highlight-color: transparent; }
    a { color: inherit; text-decoration: none; }
    p, h1, h2, h3, h4 { margin-top: 0; }
    h1, h2, h3, h4 { font-family: var(--font-display); font-weight: 800; line-height: 1.15; letter-spacing: -.03em; color: var(--ink); }
    p { margin-bottom: 18px; }
    p:last-child { margin-bottom: 0; }
    :focus-visible { outline: 4px solid var(--yellow); outline-offset: 4px; }
    .container { width: min(1180px, calc(100% - 40px)); margin-inline: auto; }
    .section { position: relative; padding: 96px 0; }
    .section-head { max-width: 760px; margin-bottom: 48px; }
    .section-head.center { margin-inline: auto; text-align: center; }
    .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      border: 2px solid #d5ebd7;
      border-radius: 999px;
      background: #f1f9ec;
      color: var(--lime-dark);
      font-size: 13px;
      font-weight: 900;
      letter-spacing: .08em;
      text-transform: uppercase;
      margin-bottom: 18px;
    }
    .eyebrow::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--lime); box-shadow: 0 0 0 3px #d5ebd7; }
    .section-title { font-size: clamp(34px, 4.4vw, 52px); margin-bottom: 18px; }
    .section-copy { color: var(--ink-muted); font-size: 18px; line-height: 1.6; }
    .gradient-text { color: var(--lime-dark); }
    .icon { width: 22px; height: 22px; flex-shrink: 0; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }

    /* Tactile 3D Buttons (Duolingo signature style) */
    .btn {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      min-height: 52px;
      padding: 13px 26px;
      border: 2px solid transparent;
      border-radius: 18px;
      cursor: pointer;
      font-family: var(--font-display);
      font-weight: 800;
      font-size: 15px;
      letter-spacing: .04em;
      text-transform: uppercase;
      line-height: 1.2;
      text-align: center;
      transition: transform .15s ease, box-shadow .15s ease, background-color .15s ease;
      user-select: none;
    }
    .btn:hover { transform: translateY(-2px); }
    .btn:active { transform: translateY(4px) !important; box-shadow: none !important; }
    .btn-primary { color: #ffffff; background: var(--lime); border-color: var(--lime); box-shadow: 0 5px 0 var(--lime-dark); }
    .btn-primary:hover { background: #61de02; box-shadow: 0 7px 0 var(--lime-dark); }
    .btn-sky { color: #ffffff; background: var(--blue); border-color: var(--blue); box-shadow: 0 5px 0 var(--blue-dark); }
    .btn-sky:hover { background: #2ab7fc; box-shadow: 0 7px 0 var(--blue-dark); }
    .btn-yellow { color: #4a3400; background: var(--yellow); border-color: var(--yellow); box-shadow: 0 5px 0 var(--yellow-dark); }
    .btn-yellow:hover { background: #ffd124; box-shadow: 0 7px 0 var(--yellow-dark); }
    .btn-light { color: var(--ink); background: #ffffff; border-color: var(--line); box-shadow: 0 5px 0 var(--line-dark); }
    .btn-light:hover { background: #f7fcff; box-shadow: 0 7px 0 var(--line-dark); }
    .btn-small { min-height: 44px; padding: 10px 20px; font-size: 13px; border-radius: 14px; }

    /* Sticky Navbar */
    .nav-wrap {
      position: sticky;
      top: 0;
      z-index: 100;
      width: 100%;
      background: rgba(255, 255, 255, .94);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border-bottom: 2px solid var(--line);
      transition: box-shadow .2s ease;
    }
    .nav-wrap.scrolled { box-shadow: 0 4px 18px rgba(10,34,48,.08); }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: 80px;
      padding: 12px 0;
    }
    .brand { display: inline-flex; align-items: center; gap: 12px; }
    .brand-icon {
      width: 44px;
      height: 44px;
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 3px 0 var(--line-dark);
      border: 2px solid var(--line);
      background: #0a2230;
      display: grid;
      place-items: center;
    }
    .brand-icon img { width: 100%; height: 100%; object-fit: cover; }
    .wordmark {
      font-family: var(--font-display);
      font-size: 32px;
      font-weight: 800;
      letter-spacing: -.05em;
      color: var(--ink);
    }
    .wordmark span { color: var(--lime); }
    .nav-links { display: flex; align-items: center; gap: 6px; list-style: none; margin: 0; padding: 0; }
    .nav-links a {
      display: block;
      padding: 10px 14px;
      border-radius: 14px;
      color: var(--ink-muted);
      font-size: 14px;
      font-weight: 800;
      transition: color .15s, background .15s;
    }
    .nav-links a:hover { color: var(--lime-dark); background: var(--lime-light); }
    .nav-actions { display: flex; align-items: center; gap: 12px; }
    .menu-toggle { display: none; width: 44px; height: 44px; border: 2px solid var(--line); border-radius: 14px; background: #fff; cursor: pointer; }
    .menu-toggle span { display: block; width: 20px; height: 3px; margin: 4px auto; border-radius: 4px; background: var(--ink); transition: transform .2s, opacity .2s; }
    .menu-toggle[aria-expanded="true"] span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
    .menu-toggle[aria-expanded="true"] span:nth-child(2) { opacity: 0; }
    .menu-toggle[aria-expanded="true"] span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

    /* Hero Section */
    .hero {
      position: relative;
      padding: 80px 0 100px;
      overflow: hidden;
      background: radial-gradient(circle at 85% 20%, #f0faf2 0%, transparent 40%), radial-gradient(circle at 15% 85%, #f0f7fb 0%, transparent 45%), #ffffff;
      border-bottom: 2px solid var(--line);
    }
    .hero-grid {
      display: grid;
      grid-template-columns: 1.05fr .95fr;
      align-items: center;
      gap: 50px;
    }
    .hero-copy { max-width: 580px; }
    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 8px 16px;
      border: 2px solid #cbe9d3;
      border-radius: 999px;
      background: #f1f9ec;
      color: #277918;
      font-size: 13px;
      font-weight: 800;
      margin-bottom: 24px;
      box-shadow: 0 3px 0 #d7eedf;
    }
    .hero-badge i { width: 9px; height: 9px; border-radius: 50%; background: var(--lime); display: inline-block; box-shadow: 0 0 0 3px #cbe9d3; }
    .hero h1 { font-size: clamp(44px, 5.5vw, 68px); line-height: 1.05; margin-bottom: 22px; }
    .hero-subtitle { font-size: 19px; color: var(--ink-muted); margin-bottom: 34px; line-height: 1.6; }
    .hero-actions { display: flex; flex-wrap: wrap; gap: 14px; margin-bottom: 30px; }
    .hero-proof { display: flex; flex-wrap: wrap; gap: 16px; color: var(--ink-muted); font-size: 13.5px; font-weight: 800; }
    .hero-proof span { display: inline-flex; align-items: center; gap: 6px; }
    .hero-proof svg { color: var(--lime); width: 18px; height: 18px; }

    /* Hero Visual Showcase with Polar Mascot */
    .hero-visual { position: relative; width: 100%; max-width: 500px; margin: 0 auto; perspective: 1000px; }
    .mascot-container {
      position: relative;
      background: linear-gradient(145deg, #eaf6fc 0%, #f0faf2 100%);
      border: 3px solid var(--line);
      border-radius: var(--radius-lg);
      padding: 30px 24px 20px;
      box-shadow: 0 10px 0 var(--line-dark), 0 25px 60px rgba(10,34,48,.12);
      text-align: center;
    }
    .mascot-img-wrap {
      position: relative;
      width: min(100%, 340px);
      margin: 0 auto 15px;
      filter: drop-shadow(0 15px 25px rgba(10,34,48,.15));
      animation: float-mascot 4s ease-in-out infinite;
    }
    .mascot-img-wrap img { width: 100%; height: auto; object-fit: contain; }
    .hero-device-mock {
      background: #ffffff;
      border: 2px solid var(--line);
      border-radius: 20px;
      padding: 16px;
      box-shadow: 0 5px 0 var(--line-dark);
      margin-top: 10px;
      text-align: left;
    }
    .mock-chat-bubble {
      padding: 10px 14px;
      border-radius: 16px;
      font-size: 13px;
      font-weight: 700;
      margin-bottom: 8px;
      max-width: 85%;
      box-shadow: 0 3px 0 rgba(0,0,0,.06);
    }
    .mock-chat-bubble.in { background: #f0f4f7; color: var(--ink); border-bottom-left-radius: 4px; }
    .mock-chat-bubble.out { background: var(--lime); color: #fff; margin-left: auto; border-bottom-right-radius: 4px; box-shadow: 0 3px 0 var(--lime-dark); }
    .float-badge {
      position: absolute;
      z-index: 5;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      background: #ffffff;
      border: 2px solid var(--line);
      border-radius: 16px;
      box-shadow: 0 4px 0 var(--line-dark), 0 12px 24px rgba(10,34,48,.1);
      font-size: 12px;
      font-weight: 800;
      color: var(--ink);
      animation: float-chip 3.5s ease-in-out infinite alternate;
    }
    .float-badge.left { top: 25px; left: -20px; }
    .float-badge.right { bottom: 65px; right: -20px; animation-delay: -1.8s; }
    .float-badge .badge-icon {
      width: 28px;
      height: 28px;
      border-radius: 8px;
      display: grid;
      place-items: center;
      color: #fff;
    }

    /* Feature Grid */
    .feature-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
    }
    .feature-card {
      position: relative;
      padding: 30px;
      background: #ffffff;
      border: 2.5px solid var(--line);
      border-radius: var(--radius);
      box-shadow: 0 6px 0 var(--line);
      transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease;
      display: flex;
      flex-direction: column;
    }
    .feature-card:hover {
      transform: translateY(-4px);
      border-color: #badcf0;
      box-shadow: 0 10px 0 #badcf0;
    }
    .feature-icon-box {
      width: 60px;
      height: 60px;
      border-radius: 18px;
      display: grid;
      place-items: center;
      margin-bottom: 22px;
      box-shadow: 0 4px 0 rgba(0,0,0,.1);
    }
    .feature-card h3 { font-size: 24px; margin-bottom: 12px; }
    .feature-card p { font-size: 15px; color: var(--ink-muted); line-height: 1.6; margin-bottom: 20px; flex-grow: 1; }
    .feature-card-footer { display: flex; align-items: center; justify-content: space-between; margin-top: auto; }
    .feature-tag {
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: .04em;
      text-transform: uppercase;
    }

    /* Lesson / How it Works section */
    .story-track {
      background: #f4faf6;
      border-top: 2px solid #e1efe6;
      border-bottom: 2px solid #e1efe6;
    }
    .story-layout {
      display: grid;
      grid-template-columns: .95fr 1.05fr;
      align-items: center;
      gap: 60px;
      padding: 90px 0;
    }
    .story-progress { display: flex; gap: 14px; margin-bottom: 28px; }
    .story-tab-btn {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 2px solid var(--line);
      background: #fff;
      box-shadow: 0 3px 0 var(--line-dark);
      cursor: pointer;
      font-family: var(--font-display);
      font-size: 17px;
      font-weight: 800;
      color: var(--ink-muted);
      transition: all .2s ease;
    }
    .story-tab-btn[aria-selected="true"] {
      background: var(--lime);
      color: #fff;
      border-color: var(--lime);
      box-shadow: 0 4px 0 var(--lime-dark);
      transform: translateY(-2px);
    }
    .story-tab-btn:active { transform: translateY(3px); box-shadow: none; }
    .story-visual-box {
      height: 420px;
      position: relative;
      background: #ffffff;
      border: 3px solid var(--line);
      border-radius: var(--radius-lg);
      box-shadow: 0 8px 0 var(--line-dark);
      overflow: hidden;
      display: grid;
      place-items: center;
      padding: 24px;
    }
    .scene-view {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 28px;
      opacity: 0;
      visibility: hidden;
      transition: opacity .3s ease, visibility .3s ease, transform .3s ease;
      transform: scale(.95);
    }
    .scene-view.active {
      opacity: 1;
      visibility: visible;
      transform: scale(1);
    }

    /* Disappearing notes demo */
    .ephemeral-section { background: #ffffff; border-bottom: 2px solid var(--line); }
    .demo-shell {
      display: grid;
      grid-template-columns: .85fr 1.15fr;
      gap: 40px;
      align-items: start;
    }
    .demo-chat-box {
      background: #ffffff;
      border: 3px solid var(--line);
      border-radius: var(--radius);
      box-shadow: 0 6px 0 var(--line-dark);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      min-height: 480px;
    }
    .demo-chat-header {
      padding: 16px 20px;
      border-bottom: 2px solid var(--line);
      background: #f7fbfd;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .demo-msgs-area {
      flex: 1;
      padding: 20px;
      overflow-y: auto;
      max-height: 320px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      background: #fafcfe;
    }
    .demo-compose-area {
      padding: 16px 20px;
      border-top: 2px solid var(--line);
      background: #ffffff;
    }
    .demo-timer-pills { display: flex; gap: 8px; margin-bottom: 12px; }
    .demo-timer-btn {
      padding: 6px 12px;
      border: 2px solid var(--line);
      border-radius: 12px;
      background: #ffffff;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      color: var(--ink-muted);
      box-shadow: 0 2px 0 var(--line);
    }
    .demo-timer-btn.active {
      background: var(--blue-light);
      border-color: var(--blue);
      color: var(--blue-dark);
      box-shadow: 0 2px 0 var(--blue);
    }

    /* Calculator & Duress */
    .vault-section { background: #f9fdfa; border-bottom: 2px solid var(--line); }
    .vault-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center; }
    .calc-wrap {
      width: min(100%, 380px);
      margin: 0 auto;
      background: #ffffff;
      border: 3px solid var(--line);
      border-radius: 28px;
      padding: 22px;
      box-shadow: 0 8px 0 var(--line-dark), 0 20px 40px rgba(10,34,48,.1);
    }
    .calc-screen {
      background: #f0f7fb;
      border: 2px solid var(--line);
      border-radius: 16px;
      padding: 14px 18px;
      text-align: right;
      margin-bottom: 18px;
      min-height: 90px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .calc-history { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 13px; color: var(--ink-muted); min-height: 18px; }
    .calc-main-num { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 36px; font-weight: 700; color: var(--ink); overflow: hidden; text-overflow: ellipsis; }
    .calc-btn-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
    .calc-b {
      min-height: 52px;
      border: 2px solid var(--line);
      border-radius: 14px;
      background: #ffffff;
      box-shadow: 0 4px 0 var(--line-dark);
      font-family: var(--font-display);
      font-size: 20px;
      font-weight: 800;
      color: var(--ink);
      cursor: pointer;
      transition: transform .1s, box-shadow .1s;
    }
    .calc-b:active { transform: translateY(3px); box-shadow: none; }
    .calc-b.op { color: var(--blue-dark); background: var(--blue-light); border-color: #c0e8fc; box-shadow: 0 4px 0 #a2d8f4; }
    .calc-b.eq { color: #ffffff; background: var(--lime); border-color: var(--lime); box-shadow: 0 4px 0 var(--lime-dark); }
    .calc-b.eq:hover { background: #61de02; }
    .calc-b.zero { grid-column: span 2; }

    /* Security Comparison Table */
    .comparison-table { width: 100%; border-collapse: separate; border-spacing: 0; border: 2.5px solid var(--line); border-radius: var(--radius); overflow: hidden; box-shadow: 0 6px 0 var(--line); background: #fff; }
    .comparison-table th, .comparison-table td { padding: 18px 24px; text-align: left; border-bottom: 2px solid var(--line); }
    .comparison-table th { background: #f7fbfd; font-family: var(--font-display); font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: .06em; color: var(--ink-muted); }
    .comparison-table th.jchatt-col { background: var(--lime-light); color: var(--lime-dark); border-bottom-color: #cbe9d3; }
    .comparison-table td.jchatt-col { background: #fbfef9; color: #23624f; font-weight: 800; }
    .comparison-table tr:last-child td { border-bottom: none; }

    /* Download Card */
    .download-section { background: #f0f8fd; border-top: 2px solid var(--line); border-bottom: 2px solid var(--line); }
    .apk-card {
      background: #ffffff;
      border: 3px solid var(--line);
      border-radius: var(--radius-lg);
      padding: 36px;
      box-shadow: 0 8px 0 var(--line-dark);
      max-width: 520px;
      margin: 0 auto;
      text-align: center;
    }

    /* Legal Modal Dialogs */
    dialog {
      position: fixed;
      inset: 0;
      margin: auto;
      border: none;
      background: transparent;
      padding: 0;
      max-width: 820px;
      width: calc(100% - 32px);
      max-height: 85vh;
      z-index: 1000;
    }
    dialog::backdrop {
      background: rgba(10, 34, 48, .65);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
    }
    .modal-card {
      background: #ffffff;
      border: 3px solid var(--line);
      border-radius: var(--radius-lg);
      padding: 36px;
      box-shadow: 0 12px 36px rgba(10,34,48,.25);
      overflow-y: auto;
      max-height: 82vh;
    }
    .modal-close-btn {
      float: right;
      width: 40px;
      height: 40px;
      border-radius: 12px;
      border: 2px solid var(--line);
      background: #fff;
      box-shadow: 0 3px 0 var(--line-dark);
      cursor: pointer;
      display: grid;
      place-items: center;
      font-weight: 800;
      margin-top: -8px;
      margin-right: -8px;
    }

    /* Footer */
    .footer {
      background: #ffffff;
      padding: 70px 0 30px;
      border-top: 2px solid var(--line);
    }
    .footer-grid {
      display: grid;
      grid-template-columns: 1.5fr repeat(3, 1fr);
      gap: 40px;
      margin-bottom: 50px;
    }
    .footer-bottom {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 24px;
      border-top: 2px solid var(--line);
      color: var(--ink-muted);
      font-size: 13px;
      font-weight: 700;
    }

    /* Floating keyframes */
    @keyframes float-mascot {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }
    @keyframes float-chip {
      0% { transform: translateY(0); }
      100% { transform: translateY(-8px); }
    }

    @media (max-width: 900px) {
      .hero-grid, .story-layout, .demo-shell, .vault-grid { grid-template-columns: 1fr; gap: 40px; }
      .feature-grid { grid-template-columns: 1fr; }
      .menu-toggle { display: block; }
      .nav-links {
        position: absolute;
        top: 100%;
        left: 20px;
        right: 20px;
        background: #fff;
        border: 2px solid var(--line);
        border-radius: 20px;
        padding: 16px;
        display: none;
        flex-direction: column;
        box-shadow: 0 8px 24px rgba(10,34,48,.12);
      }
      .nav-links.open { display: flex; }
      .footer-grid { grid-template-columns: 1fr 1fr; }
    }`;

  var LEGAL_DOCS = {
    privacy: {
      title: 'Zero-Knowledge Privacy Policy',
      updated: 'November 2026',
      content: [
        {
          heading: '1. Core Philosophy: Zero Telemetry & Cryptographic Isolation',
          body: 'JChatt is engineered from first principles on a zero-knowledge architecture. Unlike traditional messengers (e.g. WhatsApp, Telegram, or Signal) that require a cellular phone number and upload your personal address book to cloud servers, JChatt requires NO phone number, NO email address, and NO personal identity documents. All identities are derived client-side via cryptographically secure SHA-256 hashes.'
        },
        {
          heading: '2. Data Collection Disclosure: What We Do NOT Collect',
          body: '• No Phone Numbers: We never request or store phone numbers.<br>'
            + '• No Contact Book Scraping: We never access, copy, or sync your phone address book.<br>'
            + '• No Location Telemetry: We do not log GPS, IP geolocation, or physical location history.<br>'
            + '• No Advertising Identifiers: We contain zero advertising SDKs, tracking pixels, or third-party analytics trackers.<br>'
            + '• No Plaintext Keys: Your 12-word recovery seed and encryption keys are created solely in client memory and are NEVER transmitted to or stored on our servers.'
        },
        {
          heading: '3. End-to-End Cryptography & Data in Transit',
          body: 'All direct messages, group payloads, photo attachments, voice notes, and polls are sealed on the sender device before transit. Real-time signaling is routed via Firebase Realtime Database with strict authorization rules, and peer-to-peer audio/video calling uses WebRTC with DTLS-SRTP media encryption. Plaintext is only decipherable by the intended recipient holding the verified cryptographic keys.'
        },
        {
          heading: '4. Ephemeral Retention & Disappearing Timers',
          body: 'Users maintain sovereign control over message lifespans. Configurable timers (10 seconds, 1 hour, 24 hours, 7 days, or burn-after-reading) purge expired messages automatically from client storage and server nodes. 24-hour status stories self-destruct exactly 24 hours after publication.'
        },
        {
          heading: '5. GDPR & International Compliance (Regulation EU 2016/679)',
          body: '• Article 5(1)(c) (Data Minimisation): JChatt collects only the cryptographic tokens necessary to route encrypted packets.<br>'
            + '• Article 17 (Right to Erasure / Right to be Forgotten): Users can execute an instant "Burn Account" action in settings. This wipes all user profile records, handles, and conversation pointers from the database permanently.<br>'
            + '• Article 20 (Right to Data Portability): Users can export their local conversation history as encrypted or decrypted JSON at any time.<br>'
            + '• Article 32 (Security of Processing): Cryptographic state separation ensures no unauthorized third party or server administrator can access message content.'
        },
        {
          heading: '6. California Consumer Privacy Act (CCPA / CPRA)',
          body: 'We do not sell, rent, or share personal information with third parties for monetary or other valuable consideration. Because we store zero personal identifiers, there is no cross-context behavioral tracking.'
        },
        {
          heading: '7. Children\'s Online Privacy Protection Act (COPPA)',
          body: 'JChatt is not directed to children under 13 years of age. Because the service does not collect names, emails, phone numbers, or demographic data, no personal data from minors is harvested or retained.'
        },
        {
          heading: '8. Cryptographic Self-Custody & User Responsibility',
          body: 'You are the sole custodian of your 12-word recovery phrase. If you lose your recovery phrase and sign out or clear your browser data, your account and encrypted history CANNOT be recovered by JChatt, Google, or any third party.'
        }
      ]
    },

    terms: {
      title: 'Terms of Service',
      updated: 'November 2026',
      content: [
        {
          heading: '1. Agreement to Terms',
          body: 'By accessing or using JChatt (web client at jjcodersjchatt.web.app or native Android application), you agree to be bound by these Terms of Service. If you do not agree to these terms, do not access or use the application.'
        },
        {
          heading: '2. Acceptable Use Policy',
          body: 'You agree to use JChatt solely for lawful personal and professional communications. You explicitly agree NOT to:<br>'
            + '• Distribute, transmit, or store child sexual abuse material (CSAM). CSAM is strictly prohibited and subject to immediate account termination and law enforcement reporting.<br>'
            + '• Transmit viruses, worms, malware, or destructive code.<br>'
            + '• Engage in unlawful harassment, extortion, death threats, or incitement of imminent violence.<br>'
            + '• Probe, scan, or exploit vulnerabilities in the service infrastructure without written authorization.'
        },
        {
          heading: '3. Zero-Knowledge Cryptographic Architecture',
          body: 'You acknowledge and understand that JChatt provides end-to-end cryptographic encryption. Communications are sealed on client devices. You retain full and exclusive responsibility for your 12-word recovery phrase, private keys, and local device security.'
        },
        {
          heading: '4. Disclaimer of Warranties',
          body: 'THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, UPTIME GUARANTEES, OR NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, SECURE, OR ERROR-FREE AT ALL TIMES.'
        },
        {
          heading: '5. Limitation of Liability',
          body: 'TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, IN NO EVENT SHALL JCHATT, ITS AUTHORS, DEVELOPERS, OR AFFILIATES BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF DATA, LOSS OF PROFITS, OR DEVICE DAMAGE ARISING OUT OF YOUR USE OF THE SERVICE. TOTAL AGGREGATE LIABILITY SHALL NOT EXCEED $0 OR THE AMOUNT PAID BY YOU TO USE THE SERVICE.'
        },
        {
          heading: '6. Governing Law & Dispute Resolution',
          body: 'These Terms shall be governed by and construed in accordance with the laws of applicable commercial jurisdiction, without regard to conflict of law principles. Any legal action or proceeding arising under these Terms will be brought exclusively in competent arbitration courts.'
        }
      ]
    },

    security: {
      title: 'Cryptographic Security Whitepaper',
      updated: 'November 2026',
      content: [
        {
          heading: '1. Handle & Password Derivation',
          body: 'When a user registers an ID (e.g. <code>@alex.r</code>), the handle is normalized and hashed client-side using pure JavaScript SHA-256 (FIPS PUB 180-4 compliant). The resulting 64-character hex digest forms a deterministic synthetic identifier, ensuring the server database never contains plain handles or email addresses.'
        },
        {
          heading: '2. Recovery Seed & Key Agreement',
          body: 'Accounts are secured by a 12-word BIP-39 compatible mnemonic phrase generated with <code>crypto.getRandomValues()</code>. The phrase combined with the handle derives the private key via PBKDF2-HMAC-SHA256 with high iteration counts, guaranteeing zero plaintext passwords in memory or transit.'
        },
        {
          heading: '3. Peer-to-Peer Calling Media Encryption',
          body: 'Voice and video calls connect directly between devices using WebRTC DTLS-SRTP (Datagram Transport Layer Security - Secure Real-time Transport Protocol). Media packets do not pass through application proxy servers, ensuring uncompromised audio confidentiality.'
        },
        {
          heading: '4. Disguise Architecture & Camouflage Isolation',
          body: 'JChatt includes a stealth engine allowing the interface to impersonate a fully functional calculator (unlocked by typing <code>314159 =</code>), notes app, or weather widget. A separate 4-digit Duress PIN loads a decoupled decoy database with zero references to real private threads.'
        }
      ]
    },

    canary: {
      title: 'Warrant Canary & Transparency',
      updated: 'November 2026',
      content: [
        {
          heading: '1. Zero-Retention Warrant Canary',
          body: 'As of November 2026, JChatt confirms:<br>'
            + '• We have received ZERO national security letters (NSLs).<br>'
            + '• We have received ZERO FISA court orders or gag orders.<br>'
            + '• We have installed ZERO backdoors or law enforcement monitoring taps.<br>'
            + '• We have modified ZERO software routines to weaken encryption or leak user keys.'
        },
        {
          heading: '2. Technical Incapability to Decrypt',
          body: 'Because JChatt operates on client-side zero-knowledge cryptography, even if served with a court order or subpoena, JChatt cannot produce unencrypted messages, call audio, or private encryption keys. We literally do not possess them.'
        }
      ]
    }
  };

  function renderLegalDoc(docKey) {
    var doc = LEGAL_DOCS[docKey] || LEGAL_DOCS.privacy;
    var sections = doc.content.map(function (sec) {
      return '<div style="margin-bottom:20px">'
        + '<h3 style="font-size:16px;font-weight:700;color:var(--ink);margin:0 0 6px">' + sec.heading + '</h3>'
        + '<div style="font-size:13.5px;line-height:1.65;color:#334d5c">' + sec.body + '</div>'
        + '</div>';
    }).join('');

    return '<div class="legal-doc" style="max-width:820px;margin:0 auto;padding:24px 20px 48px;color:var(--ink);font-family:Sora,sans-serif">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #d8e2e6;padding-bottom:14px;margin-bottom:20px">'
      + '<div><h1 style="font-size:24px;font-weight:800;letter-spacing:-.03em;margin:0">' + doc.title + '</h1>'
      + '<span style="font-size:12px;color:#6b828f">Effective: ' + doc.updated + ' · JChatt Sovereign Systems</span></div>'
      + '<button class="pill" data-act="closelegal" style="background:var(--in);color:var(--ink);padding:6px 14px;border-radius:12px;cursor:pointer">Close</button>'
      + '</div>'
      + '<div style="display:flex;gap:8px;margin-bottom:20px;overflow-x:auto;padding-bottom:4px">'
      + '<button class="pill ' + (docKey === 'privacy' ? 'on' : '') + '" data-act="openlegal" data-v="privacy">Privacy Policy</button>'
      + '<button class="pill ' + (docKey === 'terms' ? 'on' : '') + '" data-act="openlegal" data-v="terms">Terms of Service</button>'
      + '<button class="pill ' + (docKey === 'security' ? 'on' : '') + '" data-act="openlegal" data-v="security">Security Whitepaper</button>'
      + '<button class="pill ' + (docKey === 'canary' ? 'on' : '') + '" data-act="openlegal" data-v="canary">Warrant Canary</button>'
      + '</div>'
      + sections
      + '<div style="margin-top:30px;padding:16px;background:#eef4f5;border-radius:14px;font-size:12px;color:#546e7a">'
      + 'JChatt is open-source, non-commercial software developed for sovereign, peer-to-peer privacy. For security inquiries or audit reports, review the official repository at <a href="https://github.com/JJcoders00/jchatt" target="_blank" rel="noopener" style="color:#0a2230;font-weight:700">github.com/JJcoders00/jchatt</a>.'
      + '</div>'
      + '</div>';
  }

  function renderLandingPage(activeLegalModal) {
    var legalModalHtml = '';
    if (activeLegalModal) {
      legalModalHtml = '<div class="wscrim" data-act="closelegal" style="z-index:999;position:fixed;inset:0;background:rgba(10,34,48,.6);backdrop-filter:blur(6px)"></div>'
        + '<div class="wmod" style="z-index:1000;position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:min(900px,94vw);max-height:88vh;overflow-y:auto;background:#fff;border-radius:24px;padding:24px;box-shadow:0 24px 64px rgba(10,34,48,.35)">'
        + renderLegalDoc(activeLegalModal)
        + '</div>';
    }

    return '<div class="landing-page" style="position:absolute;top:0;left:0;right:0;bottom:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;background:#ffffff;z-index:50">'
      + '<style>' + DUO_CSS + '</style>'
      + legalModalHtml
      + `<!-- Sticky Navbar -->
  <header class="nav-wrap" id="navbar">
    <div class="container nav">
      <a class="brand" href="/" aria-label="JChatt Home">
        <div class="brand-icon">
          <img src="./favicon.svg" alt="JChatt Icon" onerror="this.src='./images/logo/icon.png'">
        </div>
        <div class="wordmark">J<span>Chatt</span></div>
      </a>
      <ul class="nav-links" id="navLinks">
        <li><a href="#features">Features</a></li>
        <li><a href="#how-it-works">How It Works</a></li>
        <li><a href="#ephemeral">Disappearing Chats</a></li>
        <li><a href="#vault">Stealth Vault</a></li>
        <li><a href="#download">Download APK</a></li>
        <li><a href="#" data-modal="privacy">Privacy Policy</a></li>
        <li><a href="#" data-modal="terms">Terms</a></li>
      </ul>
      <div class="nav-actions">
        <a class="btn btn-primary btn-small" href="/web" id="openWebNavBtn">Open JChatt Web</a>
        <button class="menu-toggle" id="menuToggle" aria-label="Toggle Menu" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
  </header>

  <main>
    <!-- Hero Section -->
    <section class="hero" id="hero">
      <div class="container hero-grid">
        <div class="hero-copy">
          <div class="hero-badge">
            <i></i> Sovereign Phone-to-Phone · Zero Telemetry
          </div>
          <h1>
            Big on chat.<br>
            <span class="gradient-text">Bigger on privacy.</span>
          </h1>
          <p class="hero-subtitle">
            Say goodbye to phone number requirements, contact book harvesting, and corporate logging.
            Experience true peer-to-peer messaging, encrypted voice & video calls, and stealth vaults.
          </p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="/web">Launch JChatt Web</a>
            <a class="btn btn-light" href="#download">Download APK</a>
          </div>
          <div class="hero-proof">
            <span><svg class="icon" viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg> No SIM Required</span>
            <span><svg class="icon" viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg> WebRTC Peer-to-Peer</span>
            <span><svg class="icon" viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg> 100% Free & Sovereign</span>
          </div>
        </div>

        <div class="hero-visual">
          <div class="float-badge left">
            <div class="badge-icon" style="background:var(--lime);"><svg class="icon" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>
            <span>No Phone Numbers</span>
          </div>
          <div class="float-badge right">
            <div class="badge-icon" style="background:var(--blue);"><svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg></div>
            <span>10s Ephemeral Timers</span>
          </div>

          <div class="mascot-container">
            <div class="mascot-img-wrap">
              <img src="./images/mascot/mascot_hero.png" alt="JChatt Polar Bear Mascot" onerror="this.src='./images/logo/logo_main.png'">
            </div>
            <div class="hero-device-mock">
              <div class="mock-chat-bubble in">Your identity arrived with zero phone number! 🔒</div>
              <div class="mock-chat-bubble out">True sovereignty. DTLS-SRTP encrypted peer call?</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Feature Grid -->
    <section class="section" id="features">
      <div class="container">
        <div class="section-head center">
          <span class="eyebrow">A friendlier kind of private</span>
          <h2 class="section-title">All the good stuff.<br><span class="gradient-text">None of the nosy stuff.</span></h2>
          <p class="section-copy">Designed from first principles to restore sovereign communication without sacrificing the delight of modern messaging.</p>
        </div>

        <div class="feature-grid">
          <div class="feature-card">
            <div class="feature-icon-box" style="background:#f1fae5;color:var(--lime-dark);">
              <svg class="icon" style="width:30px;height:30px;" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            </div>
            <h3>No Phone Numbers</h3>
            <p>Skip the SMS codes and address-book uploads. Your identity is derived on-device with a 12-word cryptographic seed phrase or instant burner ID.</p>
            <div class="feature-card-footer">
              <span class="feature-tag" style="background:#f1fae5;color:var(--lime-dark);">Zero SIM</span>
            </div>
          </div>

          <div class="feature-card">
            <div class="feature-icon-box" style="background:#ddf4ff;color:var(--blue-dark);">
              <svg class="icon" style="width:30px;height:30px;" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            </div>
            <h3>Phone-to-Phone Calling</h3>
            <p>Peer-to-peer WebRTC voice & video with DTLS-SRTP encryption and acoustic echo suppression. Includes our pure Web Audio synthesizer.</p>
            <div class="feature-card-footer">
              <button class="btn btn-light btn-small" id="testToneBtn" style="font-size:11px;padding:6px 12px;min-height:36px;">Hear Ringback Tone</button>
            </div>
          </div>

          <div class="feature-card">
            <div class="feature-icon-box" style="background:#fff9e6;color:var(--yellow-dark);">
              <svg class="icon" style="width:30px;height:30px;" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
            <h3>Ephemeral Messages</h3>
            <p>Choose 10-second self-destructing timers, burn-after-reading view-once media, or status stories that expire after exactly 24 hours.</p>
            <div class="feature-card-footer">
              <span class="feature-tag" style="background:#fff9e6;color:var(--yellow-dark);">Self-Destruct</span>
            </div>
          </div>

          <div class="feature-card">
            <div class="feature-icon-box" style="background:#faf3ff;color:var(--purple-dark);">
              <svg class="icon" style="width:30px;height:30px;" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="16" y2="14"/></svg>
            </div>
            <h3>Stealth Calculator & Duress</h3>
            <p>A real, functioning calculator hides your conversations. Enter 314159= to unlock your vault, or 9999 to show a realistic decoy inbox under coercion.</p>
            <div class="feature-card-footer">
              <span class="feature-tag" style="background:#faf3ff;color:var(--purple-dark);">Camouflage</span>
            </div>
          </div>

          <div class="feature-card">
            <div class="feature-icon-box" style="background:#f1fae5;color:var(--lime-dark);">
              <svg class="icon" style="width:30px;height:30px;" viewBox="0 0 24 24"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/></svg>
            </div>
            <h3>Real-Time Cloud Relay</h3>
            <p>Firebase Realtime Database handles lightning-fast signaling and encrypted offline payload delivery while keeping zero plaintext on our servers.</p>
            <div class="feature-card-footer">
              <span class="feature-tag" style="background:#f1fae5;color:var(--lime-dark);">Instant Sync</span>
            </div>
          </div>

          <div class="feature-card">
            <div class="feature-icon-box" style="background:#ddf4ff;color:var(--blue-dark);">
              <svg class="icon" style="width:30px;height:30px;" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
            </div>
            <h3>Web & Android APK</h3>
            <p>Use JChatt right in your browser via our desktop shell, or download our native Android APK for background calls and system push notifications.</p>
            <div class="feature-card-footer">
              <span class="feature-tag" style="background:#ddf4ff;color:var(--blue-dark);">Cross-Platform</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Disappearing Messages Playground -->
    <section class="section ephemeral-section" id="ephemeral">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">Try the disappearing act</span>
          <h2 class="section-title">Say it. Set the timer.<br><span class="gradient-text">Watch it vanish.</span></h2>
          <p class="section-copy">Type a quick note below to test our real live countdown and burn engine directly in your browser.</p>
        </div>

        <div class="demo-shell">
          <div>
            <h3>Not everything needs to stay forever.</h3>
            <p>Whether it's sensitive credentials, travel itineraries, or spontaneous thoughts, our client-side burn loop purges records automatically.</p>
            <div style="background:#f7fbfd;padding:20px;border-radius:18px;border:2px solid var(--line);margin-top:24px;">
              <div style="display:flex;align-items:center;gap:10px;font-weight:800;margin-bottom:8px;color:var(--lime-dark);">
                <svg class="icon" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                <span>Zero Cloud Retention</span>
              </div>
              <p style="font-size:14px;color:var(--ink-muted);margin:0;">Notes created in this playground run entirely in client RAM and never touch any network server.</p>
            </div>
          </div>

          <div class="demo-chat-box">
            <div class="demo-chat-header">
              <span style="font-weight:800;display:flex;align-items:center;gap:8px;">
                <span style="width:10px;height:10px;border-radius:50%;background:var(--lime);display:inline-block;"></span>
                Live Ephemeral Stream
              </span>
              <button class="btn btn-light btn-small" id="clearDemoBtn" style="min-height:34px;padding:4px 12px;font-size:11px;">Clear</button>
            </div>
            <div class="demo-msgs-area" id="demoMsgList">
              <div class="mock-chat-bubble in" style="background:#eaf5fc;color:var(--blue-dark);">
                👋 Try typing a message below with a 10s timer!
              </div>
            </div>
            <form class="demo-compose-area" id="demoForm">
              <div class="demo-timer-pills">
                <button type="button" class="demo-timer-btn active" data-time="10">10 Seconds</button>
                <button type="button" class="demo-timer-btn" data-time="30">30 Seconds</button>
                <button type="button" class="demo-timer-btn" data-time="60">1 Minute</button>
              </div>
              <div style="display:flex;gap:10px;">
                <input type="text" id="demoInput" placeholder="Write a secret note..." required style="flex:1;padding:12px 16px;border:2px solid var(--line);border-radius:14px;outline:none;">
                <button type="submit" class="btn btn-primary btn-small">Burn Note</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>

    <!-- Stealth Calculator & Duress -->
    <section class="section vault-section" id="vault">
      <div class="container vault-grid">
        <div>
          <span class="eyebrow">Privacy under pressure</span>
          <h2 class="section-title">Looks like math.<br><span class="gradient-text">Protects much more.</span></h2>
          <p class="section-copy">
            When you need disguise, JChatt transforms into a fully functional standard calculator.
            Handing your unlocked device to someone? They see genuine arithmetic.
          </p>
          <div style="margin:24px 0;display:flex;flex-direction:column;gap:16px;">
            <div style="display:flex;gap:14px;align-items:center;">
              <span style="padding:6px 12px;background:#fff;border:2px solid var(--line);border-radius:10px;font-family:monospace;font-size:16px;font-weight:800;box-shadow:0 3px 0 var(--line-dark);">314159=</span>
              <span style="font-size:14px;color:var(--ink-muted);">Unlocks the Secret Conversation Vault</span>
            </div>
            <div style="display:flex;gap:14px;align-items:center;">
              <span style="padding:6px 12px;background:#fff;border:2px solid var(--line);border-radius:10px;font-family:monospace;font-size:16px;font-weight:800;box-shadow:0 3px 0 var(--line-dark);">9999</span>
              <span style="font-size:14px;color:var(--ink-muted);">Unlocks Realistic Decoy Inbox (Duress Protection)</span>
            </div>
          </div>
        </div>

        <div class="calc-wrap">
          <div class="calc-screen">
            <div class="calc-history" id="calcHistory">&nbsp;</div>
            <div class="calc-main-num" id="calcDisplay">0</div>
          </div>
          <div class="calc-btn-grid">
            <button type="button" class="calc-b op" data-calc="c">C</button>
            <button type="button" class="calc-b op" data-calc="pm">±</button>
            <button type="button" class="calc-b op" data-calc="pct">%</button>
            <button type="button" class="calc-b op" data-calc="/">÷</button>
            <button type="button" class="calc-b" data-calc="7">7</button>
            <button type="button" class="calc-b" data-calc="8">8</button>
            <button type="button" class="calc-b" data-calc="9">9</button>
            <button type="button" class="calc-b op" data-calc="*">×</button>
            <button type="button" class="calc-b" data-calc="4">4</button>
            <button type="button" class="calc-b" data-calc="5">5</button>
            <button type="button" class="calc-b" data-calc="6">6</button>
            <button type="button" class="calc-b op" data-calc="-">−</button>
            <button type="button" class="calc-b" data-calc="1">1</button>
            <button type="button" class="calc-b" data-calc="2">2</button>
            <button type="button" class="calc-b" data-calc="3">3</button>
            <button type="button" class="calc-b op" data-calc="+">+</button>
            <button type="button" class="calc-b zero" data-calc="0">0</button>
            <button type="button" class="calc-b" data-calc=".">.</button>
            <button type="button" class="calc-b eq" data-calc="=">=</button>
          </div>
        </div>
      </div>
    </section>

    <!-- Download Section -->
    <section class="section download-section" id="download">
      <div class="container" style="text-align:center;">
        <span class="eyebrow">Direct Sovereign Downloads</span>
        <h2 class="section-title">Ready for true sovereign messaging?</h2>
        <p class="section-copy" style="max-width:620px;margin:0 auto 40px;">
          Install JChatt directly without corporate trackers or app-store gatekeepers.
        </p>

        <div class="apk-card">
          <div style="width:72px;height:72px;margin:0 auto 18px;border-radius:20px;overflow:hidden;border:2px solid var(--line);box-shadow:0 4px 0 var(--line-dark);">
            <img src="./images/logo/icon.png" alt="JChatt Icon" style="width:100%;height:100%;object-fit:cover;">
          </div>
          <h3 style="font-size:26px;margin-bottom:6px;">JChatt for Android</h3>
          <p style="color:var(--ink-muted);font-size:14px;margin-bottom:20px;">v2.0 E2EE · ~22.8 MB · No Google Services Required</p>
          <div style="display:flex;gap:12px;justify-content:center;margin-bottom:24px;">
            <a class="btn btn-primary" href="https://jjcoders00.github.io/jchatt/app-debug.apk" download style="flex:1;">Download Android APK</a>
            <a class="btn btn-sky" href="/web" style="flex:1;">Launch Web Client</a>
          </div>
          <div style="font-size:12px;color:var(--ink-muted);">
            SHA-256 Verified · DTLS-SRTP Audio · Automatic Self-Healing Tunnel
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Footer -->
  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <div class="brand" style="margin-bottom:14px;">
            <div class="brand-icon" style="width:36px;height:36px;border-radius:10px;">
              <img src="./favicon.svg" alt="JChatt">
            </div>
            <div class="wordmark" style="font-size:26px;">J<span>Chatt</span></div>
          </div>
          <p style="font-size:14px;color:var(--ink-muted);line-height:1.6;">
            A sovereign, zero-telemetry, peer-to-peer messenger built for complete cryptographic freedom.
          </p>
        </div>
        <div>
          <h4 style="font-size:16px;margin-bottom:16px;">Product</h4>
          <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px;font-size:14px;">
            <li><a href="/web">JChatt Web Messenger</a></li>
            <li><a href="https://jjcoders00.github.io/jchatt/app-debug.apk" download>Android APK Download</a></li>
            <li><a href="#features">Feature Matrix</a></li>
          </ul>
        </div>
        <div>
          <h4 style="font-size:16px;margin-bottom:16px;">Security</h4>
          <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px;font-size:14px;">
            <li><a href="#" data-modal="security">Cryptographic Whitepaper</a></li>
            <li><a href="#" data-modal="canary">Warrant Canary</a></li>
            <li><a href="https://github.com/JJcoders00/jchatt" target="_blank" rel="noopener">GitHub Repository</a></li>
          </ul>
        </div>
        <div>
          <h4 style="font-size:16px;margin-bottom:16px;">Legal</h4>
          <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px;font-size:14px;">
            <li><a href="#" data-modal="privacy">Privacy Policy (GDPR/CCPA)</a></li>
            <li><a href="#" data-modal="terms">Terms of Service</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <div>© 2026 JChatt Sovereign Systems. No phone numbers. Zero telemetry.</div>
        <div>Designed with Duolingo-style tactility & first-principles sovereignty.</div>
      </div>
    </div>
  </footer>

  <!-- Legal Modal -->
  <dialog id="legalModal">
    <div class="modal-card">
      <button type="button" class="modal-close-btn" id="closeModalBtn">&times;</button>
      <div id="modalContent"></div>
    </div>
  </dialog>

  <!-- Interactive JavaScript Engine -->`
      + '</div>';
  }

  // --- Global Event Delegation for Landing Page Interactivity ---
  var audioCtx = null;
  var activeOscs = [];
  var selectedLifespan = 10;
  var calcInput = '';
  var calcLastOp = '';
  var calcA = null;

  function initInteractions() {
    document.addEventListener('click', function (e) {
      var target = e.target;

      // 1. Open Web Navigation Button
      var webBtn = target.closest('#openWebNavBtn, a[href="/web"], [data-act="openweb"]');
      if (webBtn) {
        e.preventDefault();
        try { global.history.pushState(null, '', '/web'); } catch (err) {}
        if (global.JCHATT && global.JCHATT.go) {
          var isAuth = global.JFE && global.JFE.uid;
          global.JCHATT.go(isAuth ? 'chats' : 'welcome-1', 'push');
        } else {
          global.location.href = '/web';
        }
        return;
      }

      // 2. Synthesizer Ringback Tone (pure Web Audio API)
      var toneBtn = target.closest('#testToneBtn');
      if (toneBtn) {
        e.preventDefault();
        if (activeOscs.length) {
          activeOscs.forEach(function (n) { try { n.stop(); n.disconnect(); } catch (err) {} });
          activeOscs = [];
          toneBtn.textContent = 'Hear Ringback Tone';
          return;
        }
        try {
          var AudioCtx = window.AudioContext || window.webkitAudioContext;
          audioCtx = audioCtx || new AudioCtx();
          if (audioCtx.state === 'suspended') audioCtx.resume();
          var master = audioCtx.createGain();
          var now = audioCtx.currentTime;
          master.gain.setValueAtTime(0, now);
          master.gain.linearRampToValueAtTime(0.08, now + 0.05);
          master.gain.setValueAtTime(0.08, now + 1.2);
          master.gain.linearRampToValueAtTime(0, now + 1.4);
          master.connect(audioCtx.destination);
          [440, 480].forEach(function (freq) {
            var osc = audioCtx.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = freq;
            osc.connect(master);
            osc.start(now);
            osc.stop(now + 1.5);
            activeOscs.push(osc);
          });
          activeOscs.push(master);
          toneBtn.textContent = 'Stop Tone ■';
          setTimeout(function () {
            toneBtn.textContent = 'Hear Ringback Tone';
            activeOscs = [];
          }, 1500);
        } catch (err) {
          console.warn('Web Audio error:', err);
        }
        return;
      }

      // 3. Ephemeral Timer Switchers
      var timerBtn = target.closest('.demo-timer-btn');
      if (timerBtn) {
        e.preventDefault();
        document.querySelectorAll('.demo-timer-btn').forEach(function (b) { b.classList.remove('active'); });
        timerBtn.classList.add('active');
        selectedLifespan = parseInt(timerBtn.getAttribute('data-time'), 10) || 10;
        return;
      }

      // 4. Ephemeral Demo Clear
      var clearBtn = target.closest('#clearDemoBtn');
      if (clearBtn) {
        e.preventDefault();
        var msgList = document.getElementById('demoMsgList');
        if (msgList) {
          msgList.innerHTML = '<div class="mock-chat-bubble in" style="background:#eaf5fc;color:var(--blue-dark);">👋 Playground cleared. All memory wiped!</div>';
        }
        return;
      }

      // 5. Calculator Keys
      var calcBtn = target.closest('.calc-b');
      if (calcBtn) {
        e.preventDefault();
        var cmd = calcBtn.getAttribute('data-calc');
        var calcDisplay = document.getElementById('calcDisplay');
        var calcHistory = document.getElementById('calcHistory');
        if (!calcDisplay) return;

        if (cmd === 'c') {
          calcInput = '';
          calcA = null;
          calcLastOp = '';
          calcDisplay.textContent = '0';
          if (calcHistory) calcHistory.innerHTML = '&nbsp;';
        } else if (cmd === '9' || cmd === '8' || cmd === '7' || cmd === '6' || cmd === '5' || cmd === '4' || cmd === '3' || cmd === '2' || cmd === '1' || cmd === '0' || cmd === '.') {
          calcInput += cmd;
          calcDisplay.textContent = calcInput;
          if (calcInput === '9999') {
            showModal('duress');
            calcInput = '';
            calcDisplay.textContent = '0';
          }
        } else if (cmd === '+' || cmd === '-' || cmd === '*' || cmd === '/') {
          if (calcInput) {
            calcA = parseFloat(calcInput);
            calcLastOp = cmd;
            if (calcHistory) calcHistory.textContent = calcA + ' ' + (cmd === '*' ? '×' : (cmd === '/' ? '÷' : cmd));
            calcInput = '';
          }
        } else if (cmd === '=') {
          if (calcInput === '314159') {
            showModal('vault');
            calcInput = '';
            calcDisplay.textContent = '0';
            if (calcHistory) calcHistory.innerHTML = '&nbsp;';
            return;
          }
          if (calcA !== null && calcLastOp && calcInput) {
            var b = parseFloat(calcInput);
            var res = 0;
            if (calcLastOp === '+') res = calcA + b;
            if (calcLastOp === '-') res = calcA - b;
            if (calcLastOp === '*') res = calcA * b;
            if (calcLastOp === '/') res = b !== 0 ? calcA / b : 'Error';
            if (calcHistory) calcHistory.textContent = calcA + ' ' + calcLastOp + ' ' + b + ' =';
            calcDisplay.textContent = String(res);
            calcInput = String(res);
            calcA = null;
            calcLastOp = '';
          }
        }
        return;
      }

      // 6. Modal Openers
      var modalOpener = target.closest('[data-modal]');
      if (modalOpener) {
        e.preventDefault();
        var key = modalOpener.getAttribute('data-modal');
        showModal(key);
        return;
      }

      // 7. Modal Closers
      var modalCloser = target.closest('#closeModalBtn, [data-act="close-dialog"]');
      if (modalCloser) {
        e.preventDefault();
        var dlg = document.getElementById('legalModal');
        if (dlg && dlg.close) dlg.close();
        else if (dlg) dlg.style.display = 'none';
        return;
      }

      // 8. Mobile Menu Toggle
      var menuToggle = target.closest('#menuToggle');
      if (menuToggle) {
        e.preventDefault();
        var links = document.getElementById('navLinks');
        if (links) {
          var open = links.classList.toggle('open');
          menuToggle.setAttribute('aria-expanded', String(open));
        }
        return;
      }
    });

    // Form submit for ephemeral messages demo
    document.addEventListener('submit', function (e) {
      var form = e.target.closest('#demoForm');
      if (!form) return;
      e.preventDefault();
      var input = document.getElementById('demoInput');
      var msgList = document.getElementById('demoMsgList');
      if (!input || !msgList) return;
      var val = input.value.trim();
      if (!val) return;

      var bubble = document.createElement('div');
      bubble.className = 'mock-chat-bubble out';
      var remain = selectedLifespan;
      bubble.innerHTML = val + '<br><small style="opacity:0.8;font-size:10px;">Self-destructs in <b class="cnt">' + remain + '</b>s</small>';
      msgList.appendChild(bubble);
      msgList.scrollTop = msgList.scrollHeight;
      input.value = '';

      var cntEl = bubble.querySelector('.cnt');
      var interval = setInterval(function () {
        remain--;
        if (cntEl) cntEl.textContent = remain;
        if (remain <= 0) {
          clearInterval(interval);
          bubble.style.transition = 'all 0.4s ease';
          bubble.style.opacity = '0';
          bubble.style.transform = 'scale(0.8)';
          bubble.style.filter = 'blur(4px)';
          setTimeout(function () { bubble.remove(); }, 400);
        }
      }, 1000);
    });
  }

  var modalTexts = {
    vault: '<h2 style="color:var(--lime-dark);margin-bottom:8px;">🔓 Secret Vault Unlocked</h2><p style="color:var(--ink-muted);font-size:14px;margin-bottom:20px;">Code 314159= accepted. Encrypted client state loaded.</p><div style="padding:16px;background:#f7fbfd;border:2px solid var(--line);border-radius:14px;"><div style="font-weight:800;margin-bottom:6px;">Hidden Conversations (3 active)</div><div style="font-size:13px;color:var(--ink-muted);">• Elena Rostova (Burn-after-reading active)<br>• Sovereign Research Group (Mesh relay)<br>• Offline Emergency Backup Keys</div></div><button class="btn btn-primary" style="margin-top:20px;width:100%;" data-act="close-dialog">Return to Calculator</button>',
    duress: '<h2 style="color:var(--coral-dark);margin-bottom:8px;">⚠️ Duress Mode Activated</h2><p style="color:var(--ink-muted);font-size:14px;margin-bottom:20px;">PIN 9999 accepted. Realistic decoy inbox rendered.</p><div style="padding:16px;background:#fff5f5;border:2px solid #ffd0d0;border-radius:14px;"><div style="font-weight:800;color:var(--coral-dark);margin-bottom:6px;">Decoy Messages (Ordinary Conversations)</div><div style="font-size:13px;color:var(--ink-muted);">• Grocery List (Milk, apples, bread)<br>• Mom (See you on Sunday!)<br>• Book Club Meeting notes</div></div><button class="btn btn-light" style="margin-top:20px;width:100%;" data-act="close-dialog">Close Decoy</button>',
    privacy: '<h2 style="margin-bottom:8px;">Zero-Knowledge Privacy Policy</h2><p style="color:var(--ink-muted);font-size:12px;margin-bottom:20px;">GDPR Articles 5, 17, 20 & CCPA/CPRA Compliant</p><div style="font-size:14px;line-height:1.7;color:#334d5c;"><h3>1. Core Philosophy: Zero Telemetry</h3><p>JChatt is engineered from first principles on a zero-knowledge architecture. Unlike traditional messengers that require cellular phone numbers and scrape your contact graph, JChatt requires NO phone number, NO email address, and NO personal identity documents.</p><h3>2. What We Do NOT Collect</h3><p>• No Phone Numbers: We never request or store phone numbers.<br>• No Contact Book Scraping: We never access, copy, or sync your phone address book.<br>• No Location Telemetry: We do not log GPS, IP geolocation, or physical location history.<br>• No Advertising Identifiers: We contain zero advertising SDKs or tracking pixels.</p><h3>3. Right to Erasure (Burn Account)</h3><p>Users can execute an instant "Burn Account" action in settings to permanently wipe all profile pointers, conversation keys, and associated records from client and cloud nodes.</p></div>',
    terms: '<h2 style="margin-bottom:8px;">Terms of Service</h2><p style="color:var(--ink-muted);font-size:12px;margin-bottom:20px;">Sovereign Cryptographic Architecture Agreement</p><div style="font-size:14px;line-height:1.7;color:#334d5c;"><p>By using JChatt, you acknowledge that cryptographic sovereignty places complete ownership and responsibility for identity keys in the user\'s hands. JChatt possesses no backdoor, no administrative escrow, and no mechanism to recover forgotten 12-word recovery seeds.</p></div>',
    security: '<h2 style="margin-bottom:8px;">Cryptographic Whitepaper</h2><p style="color:var(--ink-muted);font-size:12px;margin-bottom:20px;">Client-Side Isolation & DTLS-SRTP Transport</p><div style="font-size:14px;line-height:1.7;color:#334d5c;"><p>Direct messages, status stories, and media attachments are sealed on the sender device before transit. WebRTC peer connections utilize DTLS-SRTP media encryption with acoustic echo suppression and pure Web Audio synthesis.</p></div>',
    canary: '<h2 style="margin-bottom:8px;">Warrant Canary</h2><p style="color:var(--ink-muted);font-size:12px;margin-bottom:20px;">Current Status: Clean · November 2026</p><div style="font-size:14px;line-height:1.7;color:#334d5c;"><p>As of November 2026, JChatt Sovereign Systems has received zero national security letters, zero FISA court orders, zero gag orders, and zero backdoor interception requests. Our zero-knowledge architecture ensures that even if compelled, no plaintext messages or contact graphs exist to surrender.</p></div>'
  };

  function showModal(key) {
    var dlg = document.getElementById('legalModal');
    var content = document.getElementById('modalContent');
    if (!dlg || !content || !modalTexts[key]) return;
    content.innerHTML = modalTexts[key];
    if (dlg.showModal) {
      try { dlg.showModal(); } catch (e) { dlg.style.display = 'block'; }
    } else {
      dlg.style.display = 'block';
    }
  }

  initInteractions();

  global.JCLANDING = {
    LEGAL_DOCS: LEGAL_DOCS,
    renderLegalDoc: renderLegalDoc,
    renderLandingPage: renderLandingPage
  };
})(window);
