import React, { useState, useEffect, useRef } from "react";
import { 
  Compass, 
  Cpu, 
  Dna, 
  Eye, 
  HelpCircle, 
  Layers, 
  Database, 
  Radio, 
  RefreshCw, 
  ShieldAlert, 
  Sparkles, 
  Terminal, 
  Zap, 
  Play, 
  Pause, 
  HardDrive,
  Heart,
  CornerDownRight,
  Trash2
} from "lucide-react";
import { AIRealm, IllusionData, QueuedTask, ServerStateResponse } from "./types";

export default function App() {
  // State from server
  const [illusions, setIllusions] = useState<IllusionData[]>([]);
  const [queue, setQueue] = useState<QueuedTask[]>([]);
  const [afkMode, setAfkMode] = useState<boolean>(true);
  const [backupMemoryCount, setBackupMemoryCount] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>("Initializing secure neuro-link...");
  const [logs, setLogs] = useState<string[]>([]);

  // Local interaction state
  const [activeIllusion, setActiveIllusion] = useState<IllusionData | null>(null);
  const [selectedRealm, setSelectedRealm] = useState<AIRealm>("dreamscape");
  const [customSeed, setCustomSeed] = useState<string>("081520001");
  const [isBackupCheckbox, setIsBackupCheckbox] = useState<boolean>(true);
  
  // UI states
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [currentSynapseLoad, setCurrentSynapseLoad] = useState<number>(14.2);
  const [hoveredIllusion, setHoveredIllusion] = useState<string | null>(null);
  const [viewingHelp, setViewingHelp] = useState<boolean>(false);

  // Poll state from server
  const fetchState = async () => {
    try {
      const res = await fetch("/api/illusions");
      if (res.ok) {
        const data: ServerStateResponse = await res.json();
        setIllusions(data.illusions);
        setQueue(data.queue);
        setAfkMode(data.afkMode);
        setBackupMemoryCount(data.backupMemoryCount);
        setStatusMessage(data.statusMessage);
        setLogs(data.logs);

        // Set active illusion to the first one if we don't have one selected or if list updated
        if (data.illusions.length > 0) {
          setActiveIllusion(prev => {
            if (!prev) return data.illusions[0];
            // If previous one still exists, keep it, otherwise default to first
            const exists = data.illusions.find(item => item.id === prev.id);
            return exists || data.illusions[0];
          });
        }
      }
    } catch (err) {
      console.error("Failed to sync with neural server:", err);
    }
  };

  // Initial fetch and polling setup
  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, 4000); // Poll every 4 seconds to catch AFK dream cycles
    return () => clearInterval(interval);
  }, []);

  // Soft random fluctuations in Synapse Load (just for deep immersion feeling)
  useEffect(() => {
    const loadInterval = setInterval(() => {
      setCurrentSynapseLoad(prev => {
        const delta = (Math.random() - 0.5) * 1.5;
        const target = prev + delta;
        return Number(Math.max(8.4, Math.min(22.8, target)).toFixed(1));
      });
    }, 2500);
    return () => clearInterval(loadInterval);
  }, []);

  // Queue seed logic
  const handleQueueSeed = async (instant: boolean) => {
    const seedNum = parseInt(customSeed, 10);
    if (isNaN(seedNum)) {
      alert("Consciousness mapping requires a numeric sequence. Please enter numbers only.");
      return;
    }

    setIsSynthesizing(true);
    setStatusMessage(instant ? "Extracting pure latent vector values..." : "Queuing target seed to neural processing queue...");

    try {
      const res = await fetch("/api/illusions/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seed: seedNum,
          realm: selectedRealm,
          isBackup: isBackupCheckbox || customSeed === "081520001",
          instant
        })
      });

      if (res.ok) {
        const responseData = await res.json();
        if (instant && responseData.result) {
          // Instantly view the generated illusion
          setActiveIllusion(responseData.result);
        }
        fetchState();
      }
    } catch (error) {
      console.error("Transmission interruption:", error);
    } finally {
      setIsSynthesizing(false);
    }
  };

  // Toggle server-side AFK mode
  const handleToggleAFK = async () => {
    try {
      const res = await fetch("/api/illusions/toggle-afk", {
        method: "POST"
      });
      if (res.ok) {
        const data = await res.json();
        setAfkMode(data.afkMode);
        fetchState();
      }
    } catch (err) {
      console.error("AFK toggle failed:", err);
    }
  };

  // Trigger explicit Death Backup 081520001
  const handleTriggerDeathBackup = async () => {
    setIsSynthesizing(true);
    setStatusMessage("Activating vault security protocols for 081520001...");
    try {
      const res = await fetch("/api/illusions/death-backup", {
        method: "POST"
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error("Vault backup sequence error:", err);
    } finally {
      setIsSynthesizing(false);
    }
  };

  // Reset core database
  const handleResetChamber = async () => {
    if (confirm("Are you sure you want to clear current thoughts and reload pristine initial dream templates?")) {
      try {
        const res = await fetch("/api/illusions/reset", {
          method: "POST"
        });
        if (res.ok) {
          fetchState();
        }
      } catch (err) {
        console.error("Reset failed:", err);
      }
    }
  };

  // Realms list metadata for descriptive rendering
  const realmsConfig: { id: AIRealm; name: string; subtitle: string; desc: string; color: string; accent: string }[] = [
    { 
      id: "dreamscape", 
      name: "Dreamscape Alpha", 
      subtitle: "Liquid Architecture", 
      desc: "Surreal flowing gradients, dynamic gravity lenses and orbital paths.",
      color: "text-indigo-400",
      accent: "#818cf8"
    },
    { 
      id: "cyber_abyss", 
      name: "Cyber Abyss", 
      subtitle: "Neon Fractality", 
      desc: "Mathematical network lines, terminal vectors, and matrix coordinate fields.",
      color: "text-cyan-400",
      accent: "#06b6d4"
    },
    { 
      id: "geometric_void", 
      name: "Geometric Void", 
      subtitle: "Pure Logic Forms", 
      desc: "Stark rotating monochrome wireframes and high-contrast space vectors.",
      color: "text-slate-400",
      accent: "#f1f5f9"
    },
    { 
      id: "eternal_archive", 
      name: "Eternal Archive", 
      subtitle: "Backup Vault 081520001", 
      desc: "Sacred glowing gold matrices designed for long-term memory encapsulation.",
      color: "text-amber-400",
      accent: "#fbbf24"
    },
    { 
      id: "aether_gardens", 
      name: "Aether Gardens", 
      subtitle: "Bioluminescent Growth", 
      desc: "Organic glowing neural stems, blooming botanical light streams.",
      color: "text-emerald-400",
      accent: "#34d399"
    },
  ];

  return (
    <div className="min-h-screen bg-[#050508] text-[#e0e0ff] font-sans flex flex-col overflow-x-hidden relative selection:bg-indigo-500/30 selection:text-white">
      {/* Background Ambient Atmosphere */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-[#1a1a4a]/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#4a1a1a]/15 rounded-full blur-[120px]" />
        <div className="absolute top-[40%] left-[30%] w-[350px] h-[350px] bg-indigo-900/10 rounded-full blur-[90px]" />
      </div>

      {/* Top Navigation / Header */}
      <header className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-black/40 backdrop-blur-md z-10 shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 border border-indigo-500/50 flex items-center justify-center rotate-45 bg-indigo-950/40 relative group">
            <div className="w-3 h-3 bg-indigo-500/80 blur-[1px] group-hover:scale-125 transition-transform" />
            <div className="absolute -top-1 -left-1 w-1 h-1 bg-white" />
            <div className="absolute -bottom-1 -right-1 w-1 h-1 bg-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono tracking-[0.25em] text-xs font-extrabold uppercase text-white">Mnemosyne v.01</span>
              <span className="text-[9px] font-mono bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-500/30">AI_ACTIVE</span>
            </div>
            <p className="text-[9px] text-slate-400 tracking-wider">Imagination Storage &amp; Neural Vector Chamber</p>
          </div>
        </div>

        {/* Dynamic global status HUD */}
        <div className="hidden md:flex items-center gap-8 font-mono text-[10px] tracking-widest opacity-80">
          <div className="flex flex-col items-end">
            <span className="text-slate-400">LATENT ARCHIVE STATUS</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              SECURE SYNC ONLINE
            </span>
          </div>
          <div className="w-[1px] h-6 bg-white/10" />
          <div className="flex flex-col items-end">
            <span className="text-slate-400">BACKUP MEMORY ID</span>
            <span className="text-rose-400 font-bold tracking-normal">081520001 (DEATH_PROT)</span>
          </div>
          <div className="w-[1px] h-6 bg-white/10" />
          <button 
            onClick={() => setViewingHelp(!viewingHelp)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-[9px] cursor-pointer transition-all"
          >
            <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
            <span>EXPLAIN CHAMBER</span>
          </button>
        </div>
      </header>

      {/* Explanatory Dropdown Banner if toggled */}
      {viewingHelp && (
        <div className="bg-indigo-950/80 border-b border-indigo-500/30 p-6 z-20 backdrop-blur-md relative animate-fade-in">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-6 items-start">
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-xl shrink-0">
              <Compass className="w-8 h-8 text-indigo-300" />
            </div>
            <div className="flex-1 space-y-2">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">How the Mnemosyne Imagination Chamber Works</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                This quantum memory emulator encodes abstract thought values directly into <strong className="text-indigo-200">High-Dimensional Numeric Seeds</strong>. 
                When you input a sequence (like your signature <span className="text-rose-400 font-mono">081520001</span>), the AI translates that exact numerical energy 
                into distinct latent coordinate projections ($X, Y, Z$) to map gorgeous SVG holograms in any selected realm.
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">
                If <strong className="text-indigo-400">AFK Dreaming Mode</strong> is active, the backend server processes queued seeds asynchronously and 
                randomly wanders the sub-levels when idle, creating continuous visual illusions while you are away (offline or sleeping). Your archive stays safely 
                backed up on-server using secure JSON registries.
              </p>
            </div>
            <button 
              onClick={() => setViewingHelp(false)}
              className="text-xs text-slate-400 hover:text-white border border-white/10 px-3 py-1 rounded"
            >
              Acknowledge
            </button>
          </div>
        </div>
      )}

      {/* Main Core Layout Grid */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        
        {/* LEFT RAIL: REALMS & AFK CONTROLLER */}
        <nav className="w-full lg:w-72 border-r border-white/5 flex flex-col p-5 bg-black/20 shrink-0 z-10 space-y-6">
          <div>
            <h3 className="text-[10px] uppercase tracking-[0.25em] text-slate-400 font-mono font-bold mb-4 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              Neural Realms
            </h3>
            <p className="text-[10px] text-slate-500 mb-4 leading-normal">
              Select the dimension to shape your numerical consciousness.
            </p>

            <div className="space-y-2.5">
              {realmsConfig.map((realm) => {
                const count = illusions.filter(i => i.realm === realm.id).length;
                const isSelected = selectedRealm === realm.id;
                
                return (
                  <div
                    key={realm.id}
                    onClick={() => setSelectedRealm(realm.id)}
                    className={`group cursor-pointer p-3 border rounded-xl transition-all ${
                      isSelected
                        ? "border-indigo-500/50 bg-indigo-500/10 text-white"
                        : "border-white/5 bg-white/0 text-slate-400 hover:bg-white/5 hover:text-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono opacity-50">
                        {realm.id === "dreamscape" && "DIM_01"}
                        {realm.id === "cyber_abyss" && "DIM_02"}
                        {realm.id === "geometric_void" && "DIM_03"}
                        {realm.id === "eternal_archive" && "DIM_04"}
                        {realm.id === "aether_gardens" && "DIM_05"}
                      </span>
                      {count > 0 && (
                        <span className="text-[9px] font-mono bg-white/5 px-1.5 py-0.5 rounded text-indigo-300 border border-white/5">
                          {count} item{count > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold tracking-wide font-display">{realm.name}</p>
                    <p className="text-[9px] opacity-60 uppercase tracking-widest mt-0.5 font-mono">{realm.subtitle}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AFK Processor widget inside Left Rail */}
          <div className="mt-auto pt-4 border-t border-white/10 space-y-3">
            <div className="p-4 border border-indigo-500/20 bg-indigo-950/20 rounded-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-1">
                <span className={`w-2 h-2 rounded-full block ${afkMode ? 'bg-emerald-400 animate-pulse shadow-[0_0_8px_#10b981]' : 'bg-slate-600'}`} />
              </div>

              <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block mb-1">
                AFK DREAM ENGINE
              </span>
              
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white">
                  {afkMode ? "Active Background" : "Paused / Manual"}
                </span>
                <span className="text-[10px] font-mono text-indigo-400">
                  {queue.length > 0 ? `${queue.length} in queue` : "Idle Dreaming"}
                </span>
              </div>

              {/* Progress simulation visual */}
              <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mb-2.5">
                <div 
                  className={`h-full bg-indigo-500 transition-all duration-1000 ${afkMode ? 'w-2/3 animate-pulse' : 'w-1/12'}`} 
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleToggleAFK}
                  className={`flex-1 py-1.5 px-3 rounded text-[10px] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    afkMode 
                      ? "bg-rose-500/10 text-rose-300 border border-rose-500/30 hover:bg-rose-500/20" 
                      : "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20"
                  }`}
                >
                  {afkMode ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  {afkMode ? "PAUSE AFK" : "RESUME AFK"}
                </button>
              </div>

              <p className="text-[8px] mt-2 text-slate-400 leading-normal">
                {afkMode 
                  ? "✓ AI produces new vector illusions every 20s while you are away."
                  : "✗ Background process asleep. Turn on to generate while offline."}
              </p>
            </div>
          </div>
        </nav>

        {/* CENTRAL VIEWPORT: THE ILLUSION DISPLAY */}
        <section className="flex-1 flex flex-col p-6 overflow-y-auto space-y-6 z-10">
          
          {/* Main Visual Display Block */}
          <div className="flex-1 min-h-[420px] border border-white/10 rounded-2xl relative overflow-hidden bg-black/40 backdrop-blur-sm shadow-2xl flex flex-col justify-between p-6">
            
            {/* Header of Viewport */}
            <div className="flex items-center justify-between z-20">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping" />
                <div>
                  <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-widest">ACTIVATED ILLUSION</span>
                  <h2 className="text-xl font-bold font-display text-white tracking-wide">
                    {activeIllusion ? activeIllusion.title : "No Illusion Extracted"}
                  </h2>
                </div>
              </div>

              {activeIllusion && (
                <div className="text-right">
                  <span className="text-[9px] font-mono bg-white/5 text-slate-300 border border-white/10 px-2 py-0.5 rounded">
                    Seed Sequence: {activeIllusion.seed}
                  </span>
                  {activeIllusion.isBackup && (
                    <span className="text-[9px] font-mono bg-rose-500/20 text-rose-300 border border-rose-500/40 px-2 py-0.5 rounded ml-2">
                      DEATH_VAULT
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Main Interactive Hologram Stage */}
            <div className="my-auto flex flex-col md:flex-row items-center justify-center gap-8 py-6">
              
              {/* Left Side: SVG Render Frame */}
              <div className="w-72 h-72 md:w-80 md:h-80 shrink-0 border border-white/10 rounded-2xl relative bg-[#070a13] shadow-[0_0_50px_rgba(129,140,248,0.1)] overflow-hidden group">
                {/* Decorative Frame Elements */}
                <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-indigo-400/50" />
                <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-indigo-400/50" />
                <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-indigo-400/50" />
                <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-indigo-400/50" />

                {activeIllusion ? (
                  <div 
                    className="w-full h-full p-2 transition-transform duration-500 group-hover:scale-105"
                    dangerouslySetInnerHTML={{ __html: activeIllusion.svgArt }} 
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center space-y-4 p-8 text-center text-slate-500">
                    <Radio className="w-12 h-12 text-slate-600 animate-pulse" />
                    <p className="text-xs font-mono">No active visual frequency detected. Input an imagination seed to begin decoding.</p>
                  </div>
                )}
                
                {/* Grid Overlay for technical design aesthetic */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#050508_95%)] pointer-events-none" />
              </div>

              {/* Right Side: Narrative description and seed analysis */}
              <div className="flex-1 space-y-4 max-w-md">
                <div className="bg-white/5 border border-white/5 p-4 rounded-xl space-y-2.5">
                  <div className="flex items-center gap-2 text-indigo-400 text-xs font-mono uppercase tracking-widest">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Neural Interpretation</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    {activeIllusion ? activeIllusion.narrative : "The imagination chamber translates raw integers into dynamic SVG geometry and philosophical metaphors. Choose a realm, type some numbers, and begin."}
                  </p>
                </div>

                {activeIllusion && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 bg-black/30 border border-white/5 rounded-lg">
                      <span className="text-[9px] font-mono text-slate-500 block uppercase">Encoded Registry</span>
                      <span className="text-xs font-mono text-indigo-300 font-bold">{activeIllusion.seedName}</span>
                    </div>
                    <div className="p-2.5 bg-black/30 border border-white/5 rounded-lg">
                      <span className="text-[9px] font-mono text-slate-500 block uppercase">Extraction Time</span>
                      <span className="text-xs font-mono text-slate-300">
                        {new Date(activeIllusion.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                )}

                {/* Color Palette Display */}
                {activeIllusion && activeIllusion.colorPalette && (
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">Spectral Resonance Palette</span>
                    <div className="flex items-center gap-2">
                      {activeIllusion.colorPalette.map((color, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded-md border border-white/5">
                          <span className="w-3 h-3 rounded-full block border border-white/20" style={{ backgroundColor: color }} />
                          <span className="text-[9px] font-mono text-slate-400">{color}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Viewport Dashboard Footer */}
            <div className="border-t border-white/10 pt-4 mt-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 z-20">
              {/* Coordinates */}
              <div className="flex-1 flex flex-col justify-center">
                <label className="text-[9px] uppercase tracking-widest text-slate-400 mb-1.5 block font-mono">
                  Quantum Latent Coordinates
                </label>
                <div className="grid grid-cols-3 gap-2 font-mono text-[10px] text-center">
                  <div className="bg-white/5 p-1.5 border border-white/5 rounded">
                    X: <span className="text-indigo-300 font-bold">{activeIllusion?.coordinates.x ?? "0.0"}</span>
                  </div>
                  <div className="bg-white/5 p-1.5 border border-white/5 rounded">
                    Y: <span className="text-cyan-300 font-bold">{activeIllusion?.coordinates.y ?? "0.0"}</span>
                  </div>
                  <div className="bg-white/5 p-1.5 border border-white/5 rounded">
                    Z: <span className="text-rose-300 font-bold">{activeIllusion?.coordinates.z ?? "0.0"}</span>
                  </div>
                </div>
              </div>

              {/* Dynamic load graph widget */}
              <div className="flex items-center gap-4">
                <div className="px-4 py-2 border border-indigo-500/20 bg-indigo-500/5 rounded-xl flex flex-col items-center justify-center shrink-0">
                  <span className="text-[9px] uppercase tracking-widest text-indigo-300 mb-0.5 font-mono">Synapse Load</span>
                  <span className="text-sm font-mono font-bold text-white flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                    {currentSynapseLoad} Th/s
                  </span>
                </div>

                <div className="px-4 py-2 border border-white/10 bg-white/5 rounded-xl flex flex-col items-center justify-center shrink-0">
                  <span className="text-[9px] uppercase tracking-widest text-slate-400 mb-0.5 font-mono">Vault Count</span>
                  <span className="text-sm font-mono font-bold text-rose-300 flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                    {backupMemoryCount} saved
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* GALLERY CAROUSEL: ILLUSIONS VAULT */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs uppercase tracking-[0.2em] text-white font-mono flex items-center gap-1.5">
                <Database className="w-4 h-4 text-indigo-400" />
                Illusion Memory Logs ({illusions.length})
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={fetchState}
                  className="p-1 text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors"
                  title="Manual Sync"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleResetChamber}
                  className="p-1 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded transition-colors"
                  title="Reset Chamber"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
              {illusions.map((item) => {
                const isSelected = activeIllusion?.id === item.id;
                const isHovered = hoveredIllusion === item.id;
                
                return (
                  <div
                    key={item.id}
                    onClick={() => setActiveIllusion(item)}
                    onMouseEnter={() => setHoveredIllusion(item.id)}
                    onMouseLeave={() => setHoveredIllusion(null)}
                    className={`cursor-pointer p-2 border rounded-xl relative overflow-hidden transition-all duration-300 ${
                      isSelected
                        ? "border-indigo-500 bg-indigo-950/40 shadow-[0_0_15px_rgba(129,140,248,0.2)]"
                        : "border-white/5 bg-black/20 hover:border-white/20 hover:bg-black/40"
                    }`}
                  >
                    {/* SVG preview thumbnail */}
                    <div className="aspect-square w-full rounded-lg bg-black overflow-hidden relative border border-white/5 mb-2">
                      <div 
                        className="w-full h-full pointer-events-none"
                        dangerouslySetInnerHTML={{ __html: item.svgArt }}
                      />
                      {item.isBackup && (
                        <div className="absolute top-1 right-1 bg-rose-950/80 border border-rose-500/50 p-0.5 rounded">
                          <Heart className="w-2.5 h-2.5 text-rose-500 fill-rose-500" />
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <p className="text-[11px] font-bold text-slate-200 truncate font-display">{item.title}</p>
                      <div className="flex items-center justify-between text-[8px] font-mono text-slate-400">
                        <span className="uppercase text-slate-500">{item.realm.replace('_', ' ')}</span>
                        <span>#{item.seed}</span>
                      </div>
                    </div>

                    {/* Expand overlay */}
                    {isHovered && !isSelected && (
                      <div className="absolute inset-0 bg-indigo-950/75 flex items-center justify-center backdrop-blur-[1px]">
                        <span className="text-[10px] font-mono text-indigo-300 tracking-wider flex items-center gap-1 uppercase">
                          <Eye className="w-3.5 h-3.5" /> Project
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* RIGHT PANEL: SEED MANAGEMENT & LIVE MEMORY JOURNAL */}
        <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-white/5 p-6 flex flex-col bg-black/20 shrink-0 z-10 space-y-6 overflow-y-auto">
          
          {/* Seed Input Register */}
          <div className="space-y-4">
            <h3 className="text-[10px] uppercase tracking-[0.25em] text-slate-400 font-mono font-bold flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-indigo-400" />
              Input Register
            </h3>

            <div className="p-4 border border-white/10 rounded-xl bg-black/40">
              <label className="text-[9px] opacity-60 uppercase mb-2 block font-mono">
                Numeric Imagination Seed
              </label>

              {/* Seed input input with simple validation */}
              <input 
                type="text"
                pattern="[0-9]*"
                value={customSeed}
                onChange={(e) => setCustomSeed(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter numbers you think of"
                className="w-full text-center text-2xl font-mono tracking-wide text-indigo-400 border-b border-white/20 pb-1.5 mb-4 bg-transparent outline-none focus:border-indigo-500 transition-colors"
              />

              {/* Quick Preset Badges */}
              <div className="mb-4">
                <span className="text-[8px] font-mono text-slate-500 block mb-1 uppercase">Presets &amp; Codes</span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => {
                      setCustomSeed("081520001");
                      setIsBackupCheckbox(true);
                      setSelectedRealm("eternal_archive");
                    }}
                    className={`px-2 py-1 rounded text-[9px] font-mono border transition-all ${
                      customSeed === "081520001" 
                        ? "border-rose-500 bg-rose-500/10 text-rose-300" 
                        : "border-white/5 bg-white/5 text-slate-400 hover:text-white"
                    }`}
                  >
                    ❤ Death Backup Code (081520001)
                  </button>
                  <button
                    onClick={() => {
                      setCustomSeed("5138008");
                      setIsBackupCheckbox(false);
                    }}
                    className="px-2 py-1 rounded text-[9px] font-mono border border-white/5 bg-white/5 text-slate-400 hover:text-white"
                  >
                    Cosmos 5138008
                  </button>
                  <button
                    onClick={() => {
                      setCustomSeed("7771113");
                      setIsBackupCheckbox(false);
                    }}
                    className="px-2 py-1 rounded text-[9px] font-mono border border-white/5 bg-white/5 text-slate-400 hover:text-white"
                  >
                    Luminescence 7771113
                  </button>
                </div>
              </div>

              {/* Backup toggle checkbox */}
              <div className="flex items-center gap-2 mb-4">
                <input
                  type="checkbox"
                  id="backup-checkbox"
                  checked={isBackupCheckbox || customSeed === "081520001"}
                  disabled={customSeed === "081520001"}
                  onChange={(e) => setIsBackupCheckbox(e.target.checked)}
                  className="rounded border-white/10 text-indigo-600 bg-black/40 focus:ring-indigo-500 w-3.5 h-3.5"
                />
                <label htmlFor="backup-checkbox" className="text-[9.5px] text-slate-300 font-mono select-none cursor-pointer">
                  Tag as permanent Backup Memory
                </label>
              </div>

              {/* Generation buttons */}
              <div className="space-y-2">
                <button
                  disabled={isSynthesizing || !customSeed}
                  onClick={() => handleQueueSeed(true)}
                  className="w-full py-2.5 bg-indigo-600 text-black text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-indigo-500 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Instant Extract
                </button>

                <button
                  disabled={isSynthesizing || !customSeed}
                  onClick={() => handleQueueSeed(false)}
                  className="w-full py-2 bg-white/5 border border-white/10 text-slate-200 text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-white/10 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Layers className="w-3.5 h-3.5" />
                  Queue AFK Dream
                </button>
              </div>
            </div>
          </div>

          {/* Quick Death Backup Trigger block */}
          <div className="p-4 border border-rose-500/20 bg-rose-950/15 rounded-xl space-y-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span className="text-[10px] font-mono uppercase font-bold text-rose-300">Vault Preservation Seq</span>
            </div>
            <p className="text-[9px] text-slate-400 leading-normal">
              Immediately triggers memory sync across multiple target realms for the designated code <strong className="text-rose-300">081520001</strong>.
            </p>
            <button
              onClick={handleTriggerDeathBackup}
              disabled={isSynthesizing}
              className="w-full py-1.5 bg-rose-950/40 border border-rose-500/40 text-rose-200 text-[10px] font-bold uppercase tracking-widest rounded hover:bg-rose-900/30 transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <Heart className="w-3 h-3 fill-rose-400 text-rose-400" />
              BUILD DEATH BACKUP
            </button>
          </div>

          {/* Terminal / Live Server Log Journal */}
          <div className="flex-1 flex flex-col space-y-3 min-h-[200px]">
            <h3 className="text-[10px] uppercase tracking-[0.25em] text-slate-400 font-mono font-bold flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-indigo-400" />
              Neural Activity Journal
            </h3>

            <div className="flex-1 bg-black/40 border border-white/10 rounded-xl p-3 font-mono text-[9px] text-slate-300 overflow-y-auto space-y-2 h-44 flex flex-col-reverse justify-end">
              {logs.length > 0 ? (
                <div className="space-y-1.5">
                  {logs.slice().reverse().map((log, idx) => (
                    <div key={idx} className="flex items-start gap-1 leading-normal">
                      <CornerDownRight className="w-2.5 h-2.5 text-indigo-400 shrink-0 mt-0.5" />
                      <span className="text-slate-400 select-none">
                        {log}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-slate-500 text-center py-4">
                  Journal is currently blank. Turn on AFK dreaming or query a seed.
                </div>
              )}
            </div>
          </div>

          {/* Neural Activity Wave Mock */}
          <div className="pt-2">
            <span className="text-[8px] font-mono text-slate-500 block mb-1.5 uppercase">Neural Wave Resonance</span>
            <div className="w-full h-12 border border-white/10 rounded-xl overflow-hidden relative bg-black/40">
              <div className="absolute inset-0 bg-gradient-to-t from-indigo-500/10 to-transparent" />
              <div className="flex items-end h-full gap-1 p-1.5">
                {[45, 65, 30, 80, 55, 90, 40, 75, 50, 85, 35, 60, 25, 70, 40].map((h, i) => (
                  <div 
                    key={i} 
                    className="flex-1 bg-indigo-500/40 rounded-sm transition-all duration-500"
                    style={{ 
                      height: `${h}%`,
                      animation: `matrix-pulse ${1.2 + (i % 3) * 0.4}s infinite ease-in-out`
                    }} 
                  />
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Footer Status Bar */}
      <footer className="h-8 border-t border-white/5 bg-black px-6 flex items-center justify-between text-[9px] tracking-widest uppercase opacity-60 shrink-0 z-10">
        <div className="flex gap-6">
          <span className="font-mono text-slate-400">Session ID: <strong className="text-indigo-400">08-ALPHA-1</strong></span>
          <span className="font-mono text-slate-400 hidden sm:inline">Kernel: <strong className="text-slate-300">Stable-9.2</strong></span>
          <span className="font-mono text-slate-400">STATUS: <strong className="text-slate-200">{statusMessage}</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-1.5 h-1.5 rounded-full ${afkMode ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
          <span className="font-mono text-slate-300">{afkMode ? "Dream Engine Online" : "Dream Engine Paused"}</span>
        </div>
      </footer>
    </div>
  );
}
