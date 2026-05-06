/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  Lock, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Hash, 
  Terminal,
  Activity,
  Server,
  Database,
  Layers,
  ArrowRight
} from 'lucide-react';
import { analyzePassword, type ScoringResult } from './lib/scoring';
import { checkBreach, type BreachInfo } from './lib/hibp';
import { cn } from './lib/utils';

interface LifecyclePhase {
  id: number;
  label: string;
  status: 'pending' | 'active' | 'complete';
}

export default function App() {
  const [password, setPassword] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('audit');
  const [analysis, setAnalysis] = useState<ScoringResult | null>(null);
  const [breachInfo, setBreachInfo] = useState<BreachInfo | null>(null);
  const [isCheckingBreach, setIsCheckingBreach] = useState(false);

  const initialPhases: LifecyclePhase[] = [
    { id: 1, label: 'Strategic Plan', status: 'complete' },
    { id: 2, label: 'UI/UX Design', status: 'complete' },
    { id: 3, label: 'Encryption Sync', status: 'pending' },
    { id: 4, label: 'HIBP Range Test', status: 'pending' },
    { id: 5, label: 'Production Ready', status: 'pending' },
  ];
  
  const [phases, setPhases] = useState<LifecyclePhase[]>(initialPhases);

  const navItems = [
    { icon: Shield, label: 'Audit', id: 'audit' },
    { icon: Activity, label: 'Analytics', id: 'analytics' },
    { icon: Database, label: 'Breach DB', id: 'vault' },
    { icon: Terminal, label: 'Console', id: 'console' },
  ];

  const debouncedBreachCheck = useCallback(async (pwd: string) => {
    if (!pwd) {
      setBreachInfo(null);
      return;
    }
    setIsCheckingBreach(true);
    const result = await checkBreach(pwd);
    setBreachInfo(result);
    setIsCheckingBreach(false);
    
    setPhases(prev => prev.map(p => 
      p.id === 4 ? { ...p, status: 'complete' } : p
    ));
  }, []);

  useEffect(() => {
    if (password) {
      const result = analyzePassword(password);
      setAnalysis(result);
      
      setPhases(prev => prev.map(p => {
        if (p.id === 3) return { ...p, status: 'complete' };
        if (p.id === 5) return { ...p, status: 'active' };
        return p;
      }));

      const timer = setTimeout(() => {
        debouncedBreachCheck(password);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setAnalysis(null);
      setBreachInfo(null);
      setPhases(initialPhases);
    }
  }, [password, debouncedBreachCheck]);

  const scoreLabels = ['CRITICAL', 'LOW', 'MODERATE', 'SECURE', 'ELITE'];
  const scoreColors = ['text-danger', 'text-orange-500', 'text-yellow-500', 'text-accent', 'text-success'];

  return (
    <div className="h-screen w-full bg-bg text-[#E0E0E0] font-sans flex overflow-hidden relative">
      
      {/* Tactical Rail */}
      <nav className="w-16 bg-rail border-r border-line-bold flex flex-col items-center py-6 gap-8 shrink-0 relative z-40">
        <div className="w-8 h-8 bg-accent/10 border border-accent/20 rounded-full flex items-center justify-center mb-6">
          <Shield className="w-4 h-4 text-accent" />
        </div>
        
        <div className="flex flex-col gap-6">
          {navItems.map((item) => (
            <div 
              key={item.id} 
              onClick={() => setActiveTab(item.id)}
              className="group relative flex items-center justify-center cursor-pointer"
            >
              <item.icon className={cn(
                "w-5 h-5 transition-all duration-300",
                activeTab === item.id ? "text-accent scale-110 shadow-[0_0_10px_var(--color-accent-dim)]" : "text-white/20 group-hover:text-accent/60"
              )} />
              <div className="absolute left-14 px-3 py-1.5 bg-[#0F0F10] border border-white/10 rounded text-[10px] text-accent opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none whitespace-nowrap uppercase tracking-widest z-[60] shadow-xl">
                {item.label}
              </div>
              {activeTab === item.id && (
                <div className="absolute -left-1 w-1 h-5 bg-accent rounded-full shadow-[0_0_10px_var(--color-accent)]" />
              )}
            </div>
          ))}
        </div>

        <div className="mt-auto mb-2 flex flex-col items-center gap-4">
          <div className="w-px h-12 bg-gradient-to-b from-transparent via-white/10 to-transparent" />
          <div className="w-6 h-6 rounded-full border border-white/10 bg-white/5 flex items-center justify-center overflow-hidden">
             <div className="w-full h-full bg-accent/10" />
          </div>
        </div>
      </nav>

      {/* Primary Intelligence Deck */}
      <div className="flex-1 flex flex-col min-w-0 relative z-20">
        {/* Tactical Header */}
        <header className="h-16 px-8 flex items-center justify-between border-b border-line shrink-0 bg-panel/30">
          <div className="flex items-center gap-6">
            <h1 className="text-sm font-bold text-white tracking-[0.4em] uppercase">SENTINEL // AUDIT_SUITE</h1>
            <div className="h-4 w-px bg-white/10" />
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-accent/50 uppercase tracking-widest font-mono">Active_Node:</span>
              <span className="text-[10px] text-white/80 font-bold uppercase transition-all duration-500 font-mono">
                {activeTab.toUpperCase()}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-[9px] uppercase tracking-widest text-white/30 font-mono">
            <span className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--color-accent)]" />
              SESSION_ACTIVE
            </span>
            <span className="opacity-30">|</span>
            <span>SEC_LEVEL: 04</span>
          </div>
        </header>

        {/* Intelligence Viewport */}
        <main className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-panel/10">
          <div className="grid grid-cols-12 gap-6">
            
            {/* Primary Analysis Deck */}
            <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
              
              {/* Breach Input Portal */}
              <div className="bg-panel border border-line rounded-xl p-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
                  <ShieldCheck className="w-48 h-48" />
                </div>
                
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-2 h-2 bg-accent shadow-[0_0_8px_var(--color-accent)]" />
                  <h3 className="text-xs font-bold text-white tracking-widest uppercase">Encryption_Analysis</h3>
                </div>

                <div className="relative mb-8">
                  <div className="absolute inset-y-0 left-4 flex items-center">
                    <Lock className={cn("w-4 h-4 transition-colors duration-500", password ? "text-accent" : "text-white/10")} />
                  </div>
                  <input
                    type={isVisible ? "text" : "password"}
                    placeholder="Enter passphrase for audit..."
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/[0.02] border border-white/5 rounded-lg py-5 pl-12 pr-12 text-xl font-mono focus:outline-none focus:border-accent/40 transition-all placeholder:text-white/5 tracking-[0.2em] text-accent"
                  />
                  <button
                    onClick={() => setIsVisible(!isVisible)}
                    className="absolute inset-y-0 right-4 flex items-center text-white/20 hover:text-accent transition-all"
                  >
                    {isVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Strength Meter Bar */}
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden flex gap-0.5 mb-8">
                  {[0, 1, 2, 3].map((idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0 }}
                      animate={{ 
                        opacity: analysis ? (idx <= analysis.score - 1 ? 1 : 0.1) : 0,
                        backgroundColor: analysis ? (idx <= analysis.score - 1 ? 'var(--color-accent)' : 'transparent') : 'transparent'
                      }}
                      className={cn(
                        "h-full flex-1 transition-all duration-500",
                        analysis && idx <= analysis.score - 1 ? "shadow-[0_0_10px_var(--color-accent)]" : ""
                      )}
                    />
                  ))}
                </div>

                {/* Pipeline Progress */}
                <div className="grid grid-cols-5 gap-1 shrink-0">
                  {phases.map((phase) => (
                    <div key={phase.id} className="space-y-2">
                       <div className={cn(
                        "h-1 transition-all duration-700",
                        phase.status === 'complete' ? "bg-accent shadow-[0_0_8px_var(--color-accent)]" :
                        phase.status === 'active' ? "bg-accent/40" : "bg-white/5"
                      )} />
                      <p className={cn(
                        "text-[7px] uppercase tracking-tighter text-center",
                        phase.status === 'complete' || phase.status === 'active' ? "text-accent/60" : "text-white/10"
                      )}>
                        {phase.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Data Matrices */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-panel border border-line rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[9px] text-white/30 uppercase tracking-[0.2em]">Entropy</span>
                    <Activity className="w-3 h-3 text-accent" />
                  </div>
                  <div className="text-2xl text-accent font-bold uppercase transition-all duration-500">
                    {analysis ? analysis.metrics.entropy.toFixed(1) : "00.0"}
                    <span className="text-[10px] text-accent/30 ml-1 uppercase">Bits</span>
                  </div>
                </div>

                <div className="bg-panel border border-line rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[9px] text-white/30 uppercase tracking-[0.2em]">Breach_Lvl</span>
                    <ShieldAlert className={cn("w-3 h-3", breachInfo?.isBreached ? "text-danger" : "text-white/20")} />
                  </div>
                  <div className={cn("text-2xl font-bold uppercase", breachInfo?.isBreached ? "text-danger" : "text-white/40")}>
                    {isCheckingBreach ? "S_SCAN" : breachInfo?.isBreached ? `HIT_${breachInfo.count}` : password ? "CLEAN" : "WAIT"}
                  </div>
                </div>

                <div className="bg-panel border border-line rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[9px] text-white/30 uppercase tracking-[0.2em]">Threat_Grade</span>
                    <Layers className={cn("w-3 h-3", analysis ? scoreColors[analysis.score] : "text-white/20")} />
                  </div>
                  <div className={cn("text-2xl font-bold tracking-tight uppercase", analysis ? scoreColors[analysis.score] : "text-white")}>
                    {analysis ? scoreLabels[analysis.score] : "PENDING"}
                  </div>
                </div>
              </div>
            </div>

            {/* Tactical Intelligence Deck (NIST Focus) */}
            <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
              <div className="bg-panel border border-line rounded-lg p-7 flex-1 flex flex-col relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
                
                <h4 className="text-[11px] font-bold text-white mb-8 tracking-[0.3em] uppercase border-b border-line pb-4">Audit_Metrics // NIST_800-63B</h4>
                
                <div className="space-y-6 flex-1">
                  {analysis ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                      
                      {/* Detailed NIST Matrix */}
                      <div className="space-y-4">
                        <label className="text-[9px] uppercase tracking-widest text-white/40 mb-3 block">Cryptographic Constraints</label>
                        {[
                          { label: 'Minimum_Length (8+)', met: analysis.metrics.length >= 8, val: `${analysis.metrics.length}ch` },
                          { label: 'Complexity_Variance', met: analysis.metrics.hasUppercase && analysis.metrics.hasLowercase && (analysis.metrics.hasNumber || analysis.metrics.hasSymbol), val: 'OK' },
                          { label: 'Entropy_Standard', met: analysis.metrics.entropy > 45, val: `${Math.round(analysis.metrics.entropy)}b` },
                          { label: 'Pattern_Redundancy', met: analysis.feedback.warning !== 'Straight rows of keys are easy to guess' && !analysis.feedback.warning.includes('repeat'), val: 'CLEAR' },
                          { label: 'Dictionary_Integrity', met: !analysis.feedback.warning.includes('dictionary') && !analysis.feedback.warning.includes('common'), val: 'SYNC' },
                          { label: 'Breach_Anonymity', met: !!breachInfo && !breachInfo.isBreached && !breachInfo.error, val: breachInfo?.error ? 'ERR' : breachInfo?.isBreached ? 'FAIL' : 'SEC' },
                        ].map((check, i) => (
                          <div key={i} className="flex items-center justify-between text-xs group/item">
                            <div className="flex items-center gap-3">
                              <div className={cn(
                                "w-1.5 h-1.5 rotate-45 transition-all shadow-[0_0_5px_currentColor]", 
                                check.met ? "bg-success text-success" : "bg-danger text-danger"
                              )} />
                              <span className={cn(
                                "transition-colors tracking-tight", 
                                check.met ? "text-success/90" : "text-danger/90 underline decoration-dotted"
                              )}>
                                {check.label}
                              </span>
                            </div>
                            <span className={cn(
                              "font-bold transition-all text-sm", 
                              check.met ? "text-success" : "text-danger"
                            )}>
                              {check.val}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Tactical Feed */}
                      <div className="pt-8 border-t border-line">
                         <label className="text-[9px] uppercase tracking-widest text-white/40 mb-4 block">Field_Diagnostics</label>
                         <div className="bg-white/[0.02] border border-white/5 rounded p-4 space-y-3">
                           {analysis.feedback.suggestions.length > 0 ? (
                             analysis.feedback.suggestions.map((s, i) => (
                               <div key={i} className="flex gap-2 text-[11px] text-accent/70 leading-relaxed italic border-l-2 border-accent/20 pl-3">
                                 <span className="text-accent underline shrink-0">[建议]</span> {s}
                               </div>
                             ))
                           ) : (
                             <div className="text-[11px] text-success/80 flex items-center gap-3">
                               <CheckCircle2 className="w-4 h-4" />
                               OPTIMAL_SECURITY_HANDSHAKE_ACHIEVED
                             </div>
                           )}
                           {analysis.feedback.warning && (
                             <div className="text-[11px] text-danger/80 flex items-center gap-3 pt-2">
                               <ShieldAlert className="w-4 h-4" />
                               CRITICAL: {analysis.feedback.warning.toUpperCase()}
                             </div>
                           )}
                           {breachInfo?.error && (
                             <div className="text-[11px] text-danger/80 flex items-center gap-3 pt-2 border-t border-white/5 mt-2">
                               <AlertTriangle className="w-4 h-4" />
                               HIBP_ERR: {breachInfo.error.toUpperCase()}
                             </div>
                           )}
                         </div>
                      </div>

                    </motion.div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center opacity-10 py-12">
                      <Shield className="w-16 h-16 mb-4 animate-pulse" />
                      <p className="text-[11px] uppercase tracking-[0.4em]">Listening_for_Data_Packets</p>
                    </div>
                  )}
                </div>

                <div className="mt-8 pt-6 border-t border-line">
                  <div className="p-3 bg-white/[0.02] border border-white/5 text-center relative rounded">
                    <div className="absolute top-0 left-0 w-1 h-full bg-accent/20" />
                    <p className="text-[8px] uppercase tracking-widest text-white/20 mb-1 font-bold">System_Integrity_Checksum</p>
                    <p className="text-[10px] font-mono text-accent/20 break-all">
                      {password ? `SEC_AUDIT_${btoa(password).substring(0, 8)}_V2` : "AWAITING_AUDIT_TOKEN"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </main>

        {/* System Status Footer */}
        <footer className="h-10 px-8 border-t border-line flex items-center justify-between shrink-0 bg-rail/50 relative z-30">
          <div className="flex gap-8 text-[8px] font-mono tracking-[0.3em] text-white/30 uppercase items-center">
            <span className="flex items-center gap-1.5"><div className="w-1 h-1 bg-accent/40" /> SYSTEM_OS_2.0.4</span>
            <span className="hidden sm:inline flex items-center gap-1.5 font-bold"><div className="w-1 h-1 bg-accent" /> ENGINE_READY</span>
            <span className="hidden sm:inline opacity-20">||</span>
            <span className={cn("hidden sm:inline", breachInfo?.error ? "text-danger" : "text-white/30")}>
              STORAGE: {breachInfo?.error ? "RECON_HALTED" : "STABLE"}
            </span>
          </div>
          <div className="flex items-center gap-4 text-[8px] font-mono text-white/10 uppercase tracking-widest">
            <div className="flex gap-1">
              {[1,2,3,4,5].map(i => <div key={i} className={cn("w-2 h-0.5", analysis && i <= analysis.score + 1 ? "bg-accent/40" : "bg-white/5")} />)}
            </div>
            <span>STRENGTH: {(analysis?.metrics.entropy ?? 0).toFixed(2)}</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
