"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Loader2, 
  Search, 
  Lock, 
  Unlock, 
  Clock, 
  ArrowRight, 
  HelpCircle, 
  CheckCircle2, 
  ExternalLink, 
  Globe, 
  Calendar, 
  Database,
  RefreshCw,
  BookOpen,
  ChevronRight,
  Info
} from 'lucide-react';
import { validateURL, analyzeURL, AnalysisReport } from '../utils/analyzer';

// Mock recent scans to make application feel alive
interface RecentScan {
  url: string;
  safetyScore: number;
  timeAgo: string;
  status: 'SAFE' | 'WARNING' | 'DANGER';
}

const INITIAL_SCANS: RecentScan[] = [
  { url: 'github.com/trending', safetyScore: 100, timeAgo: 'Just now', status: 'SAFE' },
  { url: 'accounts.google.com', safetyScore: 100, timeAgo: '45s ago', status: 'SAFE' },
  { url: 'en.wikipedia.org/wiki/Phishing', safetyScore: 99, timeAgo: '2m ago', status: 'SAFE' },
  { url: 'paypal-security-update-alert.net', safetyScore: 8, timeAgo: '5m ago', status: 'DANGER' },
  { url: 'http://my-local-blog.com', safetyScore: 38, timeAgo: '8m ago', status: 'WARNING' },
  { url: 'stackoverflow.com', safetyScore: 98, timeAgo: '12m ago', status: 'SAFE' },
];

export default function Home() {
  const [inputUrl, setInputUrl] = useState('');
  const [urlError, setUrlError] = useState('');
  const [appState, setAppState] = useState<'IDLE' | 'LOADING' | 'RESULT'>('IDLE');
  const [report, setReport] = useState<AnalysisReport | null>(null);
  
  // Scanning simulation lines
  const [scanLogs, setScanLogs] = useState<string[]>([]);
  const [currentLogIndex, setCurrentLogIndex] = useState(0);
  const [recentScans, setRecentScans] = useState<RecentScan[]>(INITIAL_SCANS);

  const eduSectionRef = useRef<HTMLDivElement>(null);
  const checkerSectionRef = useRef<HTMLDivElement>(null);

  const logsSequence = [
    'Initializing secure Sandbox analyser...',
    'Parsing URL syntax and hostname...',
    'Resolving IP addresses and DNS records...',
    'Inspecting SSL handshake and certificates...',
    'Matching signature against phishing databases...',
    'Scanning page redirect loops and frames...',
    'Calculating final threat indicators...'
  ];

  // Rotate log lines during scanning
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (appState === 'LOADING') {
      setScanLogs([logsSequence[0]]);
      setCurrentLogIndex(0);

      interval = setInterval(() => {
        setCurrentLogIndex((prev) => {
          const nextIndex = prev + 1;
          if (nextIndex < logsSequence.length) {
            setScanLogs((logs) => [...logs, logsSequence[nextIndex]]);
            return nextIndex;
          } else {
            clearInterval(interval);
            return prev;
          }
        });
      }, 350);
    }
    return () => clearInterval(interval);
  }, [appState]);

  // Periodic updates to live ticker (Simulate activity)
  useEffect(() => {
    const liveUrls = [
      { url: 'apple.com/app-store', safetyScore: 100, status: 'SAFE' as const },
      { url: 'paypal-security-login.net', safetyScore: 4, status: 'DANGER' as const },
      { url: 'http://insecure-forum-auth.org', safetyScore: 38, status: 'WARNING' as const },
      { url: 'microsoft.com/en-us', safetyScore: 100, status: 'SAFE' as const },
      { url: 'free-crypto-giveaway-now.ru', safetyScore: 7, status: 'DANGER' as const },
      { url: 'medium.com/@security-news', safetyScore: 96, status: 'SAFE' as const },
    ];

    const interval = setInterval(() => {
      const randomItem = liveUrls[Math.floor(Math.random() * liveUrls.length)];
      const newScan: RecentScan = {
        ...randomItem,
        timeAgo: 'Just now'
      };

      setRecentScans(prev => {
        // Shift time of older ones
        const updated = prev.map(item => {
          if (item.timeAgo === 'Just now') return { ...item, timeAgo: '30s ago' };
          if (item.timeAgo.endsWith('s ago')) {
            const secs = parseInt(item.timeAgo) + 30;
            return { ...item, timeAgo: `${secs}s ago` };
          }
          if (item.timeAgo.includes('m ago')) {
            const mins = parseInt(item.timeAgo) + 1;
            return { ...item, timeAgo: `${mins}m ago` };
          }
          return item;
        });
        
        return [newScan, ...updated.slice(0, 5)];
      });
    }, 12000);

    return () => clearInterval(interval);
  }, []);

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError('');

    if (!inputUrl.trim()) {
      setUrlError('Please enter a URL to check.');
      return;
    }

    if (!validateURL(inputUrl)) {
      setUrlError('Please enter a valid URL format (e.g., website.com or https://website.com).');
      return;
    }

    setAppState('LOADING');
    try {
      const result = await analyzeURL(inputUrl);
      setReport(result);
      setAppState('RESULT');

      // Add to recent scans list
      const newScan: RecentScan = {
        url: inputUrl.replace(/^(https?:\/\/)?(www\.)?/, '').slice(0, 30) + (inputUrl.length > 30 ? '...' : ''),
        safetyScore: result.safetyScore,
        timeAgo: 'Just now',
        status: result.status
      };
      setRecentScans(prev => [newScan, ...prev.slice(0, 5)]);

    } catch (err) {
      console.error(err);
      setUrlError('An error occurred during analysis. Please try again.');
      setAppState('IDLE');
    }
  };

  const handleReset = () => {
    setInputUrl('');
    setReport(null);
    setAppState('IDLE');
    setUrlError('');
  };

  const handleQuickScan = (url: string) => {
    setInputUrl(url);
    setUrlError('');
    // Trigger form submission manually
    setTimeout(() => {
      const submitBtn = document.getElementById('analyze-submit-btn');
      if (submitBtn) submitBtn.click();
    }, 100);
  };

  const scrollToEducation = () => {
    eduSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToChecker = () => {
    checkerSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Navbar Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={handleReset}>
            <div className="relative">
              <Shield className="h-8 w-8 text-cyan-500 fill-cyan-500/10" />
              <div className="absolute -inset-1 rounded bg-cyan-500/20 blur opacity-40 animate-cyber-pulse"></div>
            </div>
            <div>
              <span className="font-bold text-xl tracking-tight text-white font-mono">
                SHIELD<span className="text-cyan-500">URL</span>
              </span>
              <span className="block text-[9px] uppercase tracking-widest text-cyan-400/80 font-mono -mt-1 font-semibold">
                Threat Intelligence
              </span>
            </div>
          </div>
          <nav className="flex items-center gap-6">
            <button 
              onClick={scrollToEducation} 
              className="text-sm font-medium text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-1.5"
            >
              <BookOpen className="h-4 w-4" />
              <span>How it Works</span>
            </button>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-xs px-3 py-1.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-all font-mono hidden sm:inline-flex items-center gap-1"
            >
              API Docs <ExternalLink className="h-3 w-3" />
            </a>
          </nav>
        </div>
      </header>

      {/* Main Hero & Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 flex flex-col gap-12 sm:gap-20">
        
        {/* Hero Section */}
        <section ref={checkerSectionRef} className="text-center relative max-w-3xl mx-auto">
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-72 h-72 bg-cyan-500/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-xs font-mono text-cyan-400 mb-6 glow-cyan">
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping"></span>
            Real-time Fraud Link Checker
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight">
            Don't Click Blindly. <br />
            <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
              Verify First.
            </span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Protect yourself from phishing traps, deceptive lookalike domains, unencrypted HTTP leaks, and hidden malware redirects. Analyze links instantly.
          </p>

          {/* MAIN SCANNERS CARD */}
          <div className="max-w-2xl mx-auto text-left">
            <div className="relative backdrop-blur-xl bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-2xl transition-all duration-300">
              
              {/* Idle State */}
              {appState === 'IDLE' && (
                <form onSubmit={handleScanSubmit} className="space-y-4">
                  <div className="relative">
                    <label htmlFor="url-input" className="sr-only">URL to Analyze</label>
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Search className="h-5 w-5 text-slate-500" />
                    </div>
                    <input
                      id="url-input"
                      type="text"
                      className={`block w-full pl-11 pr-4 py-4 bg-slate-950/80 border ${
                        urlError ? 'border-rose-500 focus:ring-rose-500/20' : 'border-slate-800 focus:border-cyan-500 focus:ring-cyan-500/20'
                      } rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-4 font-mono transition-all`}
                      placeholder="Paste or type URL (e.g. secure-paypal-alert.com)"
                      value={inputUrl}
                      onChange={(e) => {
                        setInputUrl(e.target.value);
                        if (urlError) setUrlError('');
                      }}
                    />
                  </div>

                  {urlError && (
                    <div className="flex items-center gap-2 text-rose-400 text-sm font-mono px-1">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>{urlError}</span>
                    </div>
                  )}

                  <button
                    id="analyze-submit-btn"
                    type="submit"
                    className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium shadow-lg shadow-cyan-900/20 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group cursor-pointer"
                  >
                    <span>Analyze URL Safety</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </button>

                  {/* Hotkeys / Quick Scans */}
                  <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-2.5 text-xs font-mono text-slate-500">
                    <span>Try testing:</span>
                    <button
                      type="button"
                      onClick={() => handleQuickScan('google.com')}
                      className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800/80 hover:border-cyan-500 hover:text-cyan-400 transition-all cursor-pointer"
                    >
                      google.com (Safe)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickScan('http://insecure-blog.com')}
                      className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800/80 hover:border-amber-500 hover:text-amber-400 transition-all cursor-pointer"
                    >
                      insecure-blog.com (No SSL)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickScan('paypal-security-alert.net')}
                      className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800/80 hover:border-rose-500 hover:text-rose-400 transition-all cursor-pointer"
                    >
                      paypal-security (Phishing)
                    </button>
                  </div>
                </form>
              )}

              {/* Loading State */}
              {appState === 'LOADING' && (
                <div className="py-8 flex flex-col items-center justify-center relative overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent animate-scanline"></div>
                  
                  <Loader2 className="h-12 w-12 text-cyan-400 animate-spin mb-6" />
                  
                  <h3 className="text-lg font-mono text-white mb-4 flex items-center gap-2">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></span>
                    Scanning URL Registry...
                  </h3>
                  
                  <div className="w-full max-w-md bg-slate-950/80 border border-slate-800/60 rounded-lg p-4 font-mono text-xs text-slate-400 space-y-2 select-none h-44 overflow-y-auto">
                    {scanLogs.map((log, index) => (
                      <div key={index} className="flex items-start gap-2 animate-fadeIn">
                        <span className="text-cyan-500 shrink-0">⚡</span>
                        <span className={index === scanLogs.length - 1 ? "text-cyan-300 font-semibold" : ""}>{log}</span>
                      </div>
                    ))}
                    <div className="w-1.5 h-4 bg-cyan-500 animate-pulse inline-block ml-6 mt-1"></div>
                  </div>
                  
                  <p className="text-xs text-slate-500 mt-6 font-mono">
                    Target: {inputUrl}
                  </p>
                </div>
              )}

              {/* Result State */}
              {appState === 'RESULT' && report && (
                <div className="space-y-6">
                  {/* Result Headers */}
                  {report.status === 'SAFE' && (
                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-4 glow-emerald">
                      <div className="p-2.5 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0">
                        <ShieldCheck className="h-7 w-7" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-emerald-400">This URL appears to be SAFE.</h3>
                        <p className="text-xs text-emerald-400/80 font-mono mt-1 break-all">
                          Target: {report.url}
                        </p>
                        <p className="text-sm text-slate-300 mt-2">
                          Our threat intelligence engines evaluated this domain and found no known phishing fingerprints, blacklisted records, or typosquatting characteristics.
                        </p>
                      </div>
                    </div>
                  )}

                  {report.status === 'WARNING' && (
                    <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-4 glow-amber">
                      <div className="p-2.5 rounded-lg bg-amber-500/20 text-amber-400 shrink-0">
                        <AlertTriangle className="h-7 w-7" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-amber-400">CAUTION: Security Warning</h3>
                        <p className="text-xs text-amber-400/80 font-mono mt-1 break-all">
                          Target: {report.url}
                        </p>
                        <p className="text-sm text-slate-300 mt-2">
                          This URL is marked caution. It lacks standard SSL encryption or uses suspicious configuration patterns. Exercise high vigilance.
                        </p>
                      </div>
                    </div>
                  )}

                  {report.status === 'DANGER' && (
                    <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-4 glow-rose">
                      <div className="p-2.5 rounded-lg bg-rose-500/20 text-rose-400 shrink-0">
                        <ShieldAlert className="h-7 w-7" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-rose-400">WARNING: High Risk / Fraudulent Link Detected</h3>
                        <p className="text-xs text-rose-400/80 font-mono mt-1 break-all">
                          Target: {report.url}
                        </p>
                        <p className="text-sm text-slate-300 mt-2">
                          Do not enter credentials or complete downloads on this site. This URL matches known typosquatting patterns, lacks critical certification, or is blacklisted in phishing registries.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Main Safety Stats & Radial Chart */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                    
                    {/* Score Ring */}
                    <div className="p-5 rounded-xl bg-slate-950/80 border border-slate-800/80 flex flex-col items-center justify-center text-center">
                      <span className="text-xs font-mono text-slate-500 mb-3 uppercase tracking-wider">Safety Score</span>
                      <div className="relative flex items-center justify-center w-28 h-28">
                        {/* Circular SVG chart */}
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="56"
                            cy="56"
                            r="48"
                            className="stroke-slate-800"
                            strokeWidth="8"
                            fill="transparent"
                          />
                          <circle
                            cx="56"
                            cy="56"
                            r="48"
                            className={`transition-all duration-1000 ${
                              report.status === 'SAFE' 
                                ? 'stroke-emerald-500' 
                                : report.status === 'WARNING' 
                                ? 'stroke-amber-500' 
                                : 'stroke-rose-500'
                            }`}
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray={301.6}
                            strokeDashoffset={301.6 - (301.6 * report.safetyScore) / 100}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                          <span className={`text-2xl font-bold font-mono ${
                            report.status === 'SAFE' 
                              ? 'text-emerald-400' 
                              : report.status === 'WARNING' 
                              ? 'text-amber-400' 
                              : 'text-rose-400'
                          }`}>
                            {report.safetyScore}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">/ 100</span>
                        </div>
                      </div>
                    </div>

                    {/* Metadata items */}
                    <div className="col-span-2 p-5 rounded-xl bg-slate-950/80 border border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded bg-slate-900 border border-slate-800 ${report.sslStatus === 'VALID' ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {report.sslStatus === 'VALID' ? <Lock className="h-5 w-5" /> : <Unlock className="h-5 w-5" />}
                        </div>
                        <div>
                          <span className="block text-[10px] font-mono text-slate-500 uppercase">SSL Certificate</span>
                          <span className="font-bold text-sm">{report.sslStatus}</span>
                          {report.sslIssuer && (
                            <span className="block text-[10px] text-slate-400 truncate max-w-[150px] sm:max-w-[180px]" title={report.sslIssuer}>
                              {report.sslIssuer}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded bg-slate-900 border border-slate-800 text-cyan-400">
                          <Calendar className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="block text-[10px] font-mono text-slate-500 uppercase">Domain Age</span>
                          <span className="font-bold text-sm block">{report.domainAge}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded bg-slate-900 border border-slate-800 text-blue-400">
                          <Database className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="block text-[10px] font-mono text-slate-500 uppercase">Threat Registries</span>
                          <span className="font-bold text-sm block">
                            {report.threatDatabasesChecked.filter(db => db.status === 'FLAGGED').length} / {report.threatDatabasesChecked.length} Flagged
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded bg-slate-900 border border-slate-800 text-indigo-400">
                          <Globe className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="block text-[10px] font-mono text-slate-500 uppercase">SSL Strength</span>
                          <span className="font-bold text-sm block">{report.details.sslStrength}</span>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Risk Factors Breakdown */}
                  {report.riskFactors.length > 0 && (
                    <div className="p-5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                      <h4 className="text-sm font-bold font-mono text-white mb-3 flex items-center gap-2">
                        <Info className="h-4 w-4 text-cyan-400" />
                        Risk Analysis Highlights
                      </h4>
                      <ul className="space-y-2">
                        {report.riskFactors.map((factor, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-400 font-mono">
                            <span className="text-rose-500 select-none">✕</span>
                            <span>{factor}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Threat Intelligence Database Feedbacks */}
                  <div className="p-5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                    <h4 className="text-sm font-bold font-mono text-white mb-3">
                      Threat Database Results
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {report.threatDatabasesChecked.map((db, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 rounded bg-slate-900/60 border border-slate-800/80 text-xs font-mono">
                          <span className="text-slate-400">{db.name}</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            db.status === 'CLEAN' 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}>
                            {db.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action row */}
                  <div className="pt-2 flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={handleReset}
                      className="flex-1 py-3.5 px-6 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-white font-medium transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className="h-4 w-4" />
                      <span>Analyze Another URL</span>
                    </button>
                    {report.status !== 'SAFE' && (
                      <a
                        href="https://phish.report"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-3.5 px-6 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-medium transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>Report Malicious Link</span>
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>
        </section>

        {/* Live Scans Ticker Section */}
        <section className="max-w-4xl mx-auto">
          <div className="text-center mb-6">
            <h2 className="text-sm font-semibold font-mono tracking-widest text-slate-500 uppercase flex items-center justify-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              Live Scan Activity Stream
            </h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentScans.map((scan, idx) => (
              <div 
                key={idx}
                className="p-4 rounded-xl backdrop-blur-md bg-slate-900/40 border border-slate-800/60 flex items-center justify-between gap-3 text-xs transition-all hover:bg-slate-900/60"
              >
                <div className="flex-1 min-w-0">
                  <span className="block font-mono text-slate-300 truncate" title={scan.url}>{scan.url}</span>
                  <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">{scan.timeAgo}</span>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-2 py-0.5 rounded-md font-mono text-[10px] font-bold ${
                    scan.status === 'SAFE' 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : scan.status === 'WARNING'
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  }`}>
                    {scan.safetyScore}/100
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Educational Manual Check Guide */}
        <section ref={eduSectionRef} className="pt-8 border-t border-slate-800/80">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-1.5 text-cyan-400 font-mono text-xs uppercase tracking-widest mb-3">
              <HelpCircle className="h-4 w-4" />
              <span>Cybersecurity Literacy</span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">
              How to Spot a Fake URL manually
            </h2>
            <p className="text-slate-400">
              Automated detectors are powerful, but hackers use highly clever tricks. Train your eyes to recognize these primary indicators of web fraud.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Typosquatting Card */}
            <div className="p-6 rounded-2xl bg-slate-900/30 border border-slate-800/80 backdrop-blur-md flex flex-col justify-between hover:border-slate-700 transition-all group">
              <div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-cyan-400 w-fit mb-5 group-hover:bg-cyan-500/10 transition-colors">
                  <Globe className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-3">Lookalike Domains</h3>
                <p className="text-sm text-slate-400 leading-relaxed mb-4">
                  Cybercriminals register domains matching big brands with tiny spellcheck modifications, known as <strong>Typosquatting</strong>. For instance, using <code className="text-rose-400 bg-rose-950/20 px-1 py-0.5 rounded font-mono">arnazon.com</code> instead of <code className="text-emerald-400 bg-emerald-950/20 px-1 py-0.5 rounded font-mono">amazon.com</code>.
                </p>
              </div>
              <div className="text-xs font-mono text-cyan-400/80 flex items-center gap-1 mt-2">
                <span>Check characters closely</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </div>

            {/* Missing HTTPS */}
            <div className="p-6 rounded-2xl bg-slate-900/30 border border-slate-800/80 backdrop-blur-md flex flex-col justify-between hover:border-slate-700 transition-all group">
              <div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-amber-400 w-fit mb-5 group-hover:bg-amber-500/10 transition-colors">
                  <Unlock className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-3">Unencrypted HTTP Connections</h3>
                <p className="text-sm text-slate-400 leading-relaxed mb-4">
                  Without SSL encryption, every item you enter (passwords, credit cards) travels as plaintext. Always verify that URL addresses begin with <code className="text-emerald-400 bg-emerald-950/20 px-1 py-0.5 rounded font-mono">https://</code>, showing the padlock icon next to the address.
                </p>
              </div>
              <div className="text-xs font-mono text-amber-400/80 flex items-center gap-1 mt-2">
                <span>Look for the browser lock</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </div>

            {/* Urgent context */}
            <div className="p-6 rounded-2xl bg-slate-900/30 border border-slate-800/80 backdrop-blur-md flex flex-col justify-between hover:border-slate-700 transition-all group">
              <div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-rose-400 w-fit mb-5 group-hover:bg-rose-500/10 transition-colors">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-3">Urgent/Threatening Context</h3>
                <p className="text-sm text-slate-400 leading-relaxed mb-4">
                  Phishing traps almost always use social engineering to force rapid responses. Look out for URLs linked to high-stress text directives such as: <code className="text-rose-400 bg-rose-950/20 px-1 py-0.5 rounded font-mono">"Account suspended, verify identity now"</code> or <code className="text-rose-400 bg-rose-950/20 px-1 py-0.5 rounded font-mono">"Unusual activity detected"</code>.
                </p>
              </div>
              <div className="text-xs font-mono text-rose-400/80 flex items-center gap-1 mt-2">
                <span>Slow down before clicking</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </div>

          </div>
        </section>

        {/* Developer Integration Section */}
        <section className="p-6 sm:p-8 rounded-2xl bg-slate-900/20 border border-slate-800/80 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h3 className="text-lg font-bold text-white">Scale threat detection with automated APIs</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              This checker uses our simulated scan parameters. To connect ShieldURL to true industrial scanning intelligence, register for developer access tokens and configure our Safe Browsing and VirusTotal connectors.
            </p>
          </div>
          <button 
            onClick={scrollToChecker} 
            className="w-full sm:w-auto py-3 px-6 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 hover:border-cyan-500/40 text-sm font-semibold transition-all shrink-0 cursor-pointer text-center"
          >
            Get API Token
          </button>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-8 text-center text-xs font-mono text-slate-600">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>&copy; 2026 ShieldURL Inc. All systems operational.</span>
          <div className="flex gap-4">
            <a href="#" className="hover:text-cyan-500 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-cyan-500 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-cyan-500 transition-colors">System Status</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
