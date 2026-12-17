import React from 'react';
import serverMeshNodeImg from '../assets/images/server_mesh_node_1791216991425.jpg';
import { ActiveTab } from '../types';
import { TopologyInspector } from './TopologyInspector';
import { 
  FolderSync,
  Sparkles,
  ArrowRight,
  Shield
} from 'lucide-react';

interface ArchitectureViewProps {
  onSelectTab: (tab: ActiveTab) => void;
  onSelectOnboarding?: (engine: 'sftp' | 'nextcloud') => void;
}

export const ArchitectureView: React.FC<ArchitectureViewProps> = ({ onSelectTab, onSelectOnboarding }) => {
  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Hero Showcase with Engineering Asset */}
      <div className="flex flex-col min-[900px]:max-lg:flex-row min-[900px]:max-lg:items-stretch lg:flex-row lg:items-stretch justify-between gap-8 max-[899px]:gap-6 w-full pt-0 max-[899px]:pt-2">
        <div className="flex-1 min-w-0 flex flex-col justify-between h-full space-y-4 max-[899px]:space-y-5">
          <div className="text-left max-[899px]:text-center">
            <h1 className="text-[28px] sm:max-[899px]:text-4xl min-[900px]:max-lg:text-[21px] min-[900px]:max-lg:leading-tight min-[900px]:max-lg:whitespace-nowrap lg:text-[29px] xl:text-[36px] 2xl:text-[40px] font-bold tracking-tight text-white leading-[1.15] lg:leading-tight lg:whitespace-nowrap">
              Self-Hosted Private Cloud & Direct Storage Stack
            </h1>

            <p className="mt-3.5 sm:mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto min-[900px]:max-lg:mx-0 min-[900px]:max-lg:max-w-none lg:mx-0 lg:max-w-none text-justify">
              Transform your home PC or laptop into an enterprise-grade private cloud server accessible worldwide over 5G. 
              Bypass fragile dynamic DNS, avoid risky router port forwarding, and preserve complete data ownership on your local hard drives.
            </p>
          </div>

          {/* Desktop CTA Buttons (900px+ including Desktop Site mode & desktop) */}
          <div className="hidden min-[900px]:flex flex-col items-stretch w-full max-w-md gap-2.5 pt-2 pb-0 mb-0">
            <button
              onClick={() => onSelectOnboarding ? onSelectOnboarding('sftp') : onSelectTab('onboarding')}
              className="w-full flex items-center justify-between gap-2 px-4 py-2.5 text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition-all cursor-pointer shadow-xs group"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Direct SFTP Getting Started (5 Min)</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              onClick={() => onSelectOnboarding ? onSelectOnboarding('nextcloud') : onSelectTab('onboarding')}
              className="w-full flex items-center justify-between gap-2 px-4 py-2.5 text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition-all cursor-pointer shadow-xs group"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Nextcloud AIO Getting Started</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              onClick={() => onSelectTab('backup')}
              className="w-full flex items-center justify-between gap-2 px-4 py-2.5 text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition-all cursor-pointer shadow-xs group"
            >
              <div className="flex items-center gap-2">
                <FolderSync className="w-3.5 h-3.5" />
                <span>3-2-1 Resilience & Recovery Playbook</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Hero Visual Showcase Graphic with zero-broken-image fallback */}
        <div className="w-full sm:max-[899px]:w-[440px] md:max-[899px]:w-[500px] min-[900px]:max-lg:w-[360px] min-[900px]:max-lg:items-end min-[900px]:max-lg:self-stretch lg:w-[460px] xl:w-[500px] shrink-0 relative group min-w-0 flex flex-col justify-end items-center lg:items-end self-center lg:self-stretch">
          <div className="relative rounded-2xl max-[899px]:rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl aspect-[16/9] w-full transition-all duration-300">
            <img
              src={serverMeshNodeImg}
              alt="VaultGuide mesh server node illustration"
              loading="eager"
              decoding="async"
              className="w-full h-full max-w-full object-cover group-hover:scale-105 transition-transform duration-500 block"
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.dataset.fallbackTried) {
                  target.dataset.fallbackTried = 'true';
                  target.src = '/server_mesh_node_1791216991425.jpg';
                }
              }}
            />
            {/* Subtle Gradient Scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent pointer-events-none" />

            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] text-slate-300">
              <span className="font-mono text-cyan-300 font-semibold">100.64.0.0/10 WireGuard Mesh</span>
              <span className="font-mono text-slate-400">Zero Open Ports</span>
            </div>
          </div>
        </div>
      </div>

      {/* Network Architecture & Security Model */}
      <section className="p-6 max-[899px]:p-4 sm:max-[899px]:p-5 bg-[#f5ece1]/50 rounded-xl max-[899px]:rounded-2xl border border-[#dfcebd] space-y-6 max-[899px]:space-y-5 shadow-xs">
        <div className="border-b border-[#ebdcc9] pb-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300/80 text-amber-800 flex items-center justify-center shrink-0 min-[900px]:hidden mx-auto sm:mx-0">
            <Shield className="w-5 h-5" />
          </div>
          <div className="text-left max-sm:text-center">
            <h2 className="text-lg font-bold text-[#2d1c10]">Network Architecture & Security Model</h2>
            <p className="text-xs text-[#6b4c35] mt-0.5">
              Simulate how traffic flows from your mobile device through the encrypted WireGuard mesh vs direct exposure.
            </p>
          </div>
        </div>

        {/* The interactive component selector: the six-node pipeline bar & detail panel */}
        <TopologyInspector />

        {/* Real-time Architecture Pathway Ribbon */}
        <div className="p-3.5 rounded-xl max-lg:rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition-all bg-emerald-50/70 border-emerald-300/80 text-emerald-950">
          <div className="flex items-start sm:items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse shrink-0 mt-1 sm:mt-0" />
            <span className="font-mono font-bold uppercase text-[11px] tracking-wide shrink-0">
              Active Route:
            </span>
            <span className="font-mono text-[11px] break-all sm:break-normal">
              Phone (5G) ──► WireGuard Tunnel (100.64.0.0/10) ──► Laptop Host (Port 22/8080 Private) ──► D:\PersonalCloud
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};
