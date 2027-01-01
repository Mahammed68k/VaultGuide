import React from 'react';
import { ActiveTab } from '../types';
import { TopologyInspector } from './TopologyInspector';
import { AboutLinksCard, LinksPolicyTab } from './AboutLinksCard';
import { 
  FolderSync,
  Sparkles,
  ArrowRight,
  Shield
} from 'lucide-react';

interface ArchitectureViewProps {
  onSelectTab: (tab: ActiveTab) => void;
  onSelectOnboarding?: (engine: 'sftp' | 'nextcloud') => void;
  onOpenTerms?: (tab: LinksPolicyTab) => void;
}

export const ArchitectureView: React.FC<ArchitectureViewProps> = ({
  onSelectTab,
  onSelectOnboarding,
  onOpenTerms,
}) => {
  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Hero Showcase with Engineering Asset */}
      <div className="flex flex-col lg:flex-row lg:items-stretch justify-between gap-8 max-lg:gap-6 lg:gap-6 xl:gap-8 w-full pt-0 max-lg:pt-2">
        <div className="flex-1 min-w-0 flex flex-col justify-between h-full space-y-4 max-lg:space-y-5">
          <div className="w-full text-center lg:text-left">
            <h1 className="text-[28px] min-[520px]:max-lg:text-4xl lg:text-[21.5px] xl:text-[34px] 2xl:text-[40px] font-bold tracking-tight text-white leading-[1.15] lg:leading-tight lg:whitespace-nowrap">
              Self-Hosted Private Cloud & Direct Storage Stack
            </h1>

            <p className="w-full max-w-none mt-3.5 sm:mt-4 text-sm sm:text-base lg:text-[13px] xl:text-base text-slate-300 leading-relaxed text-justify">
              Transform your home PC or laptop into an enterprise-grade private cloud server accessible worldwide over 5G. 
              Bypass fragile dynamic DNS, avoid risky router port forwarding, and preserve complete data ownership on your local hard drives.
            </p>
          </div>

          {/* Desktop CTA Buttons (960px+ & Mobile Desktop Site) */}
          <div className="hidden lg:flex flex-col items-stretch w-full lg:max-w-sm xl:max-w-md gap-2.5 pt-2 pb-0 mb-0">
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
        <div className="w-full lg:w-[350px] xl:w-[460px] 2xl:w-[500px] shrink-0 relative group min-w-0 flex flex-col justify-start items-center lg:items-end self-stretch">
          <div className="relative rounded-2xl max-lg:rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl aspect-[16/9] lg:aspect-auto lg:h-full w-full transition-all duration-300">
            <picture className="block w-full h-full">
              <source
                type="image/webp"
                srcSet="/server_mesh_node_540.webp 540w, /server_mesh_node_800.webp 800w, /server_mesh_node_1200.webp 1200w"
                sizes="(max-width: 1023px) 100vw, (max-width: 1279px) 350px, 500px"
              />
              <img
                src="/server_mesh_node_1791216991425.jpg"
                alt="VaultGuide mesh server node illustration"
                width={800}
                height={446}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="w-full h-full max-w-full object-cover group-hover:scale-105 transition-transform duration-500 block"
              />
            </picture>
            {/* Subtle Gradient Scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Network Architecture & Security Model */}
      <section>
        {/* Combined header + six-node pipeline bar card & detail panel */}
        <TopologyInspector
          header={
            <div className="w-full">
              <div className="w-full flex flex-wrap items-center justify-start gap-x-2.5 gap-y-1.5 min-[520px]:flex-nowrap min-[520px]:gap-3.5 text-left">
                <div className="w-8 h-8 min-[520px]:w-11 min-[520px]:h-11 rounded-lg min-[520px]:rounded-xl bg-gradient-to-br from-amber-100 to-amber-50/90 border border-amber-300/75 text-amber-800 flex items-center justify-center shrink-0 shadow-2xs">
                  <Shield className="w-4 h-4 min-[520px]:w-5 min-[520px]:h-5" />
                </div>
                <div className="max-[519px]:contents min-[520px]:flex-1 min-[520px]:min-w-0">
                  <h2 className="flex-1 min-w-0 text-lg min-[520px]:text-2xl font-bold tracking-tight text-[#2d1c10] leading-snug">
                    Network Architecture & Security Model
                  </h2>
                  <p className="max-[519px]:basis-full w-full text-xs min-[520px]:text-[13px] text-[#6b4c35] min-[520px]:mt-0.5 leading-relaxed text-justify">
                    Simulate how traffic flows from your mobile device through the encrypted WireGuard mesh vs direct exposure.
                  </p>
                </div>
              </div>
            </div>
          }
        />
      </section>

      {/* Mobile & Tablet Only: Quick Links Card below Network Architecture & Security Model */}
      <div className="lg:hidden">
        <AboutLinksCard
          activeItem="home"
          onSelectTab={onSelectTab}
          onOpenTerms={onOpenTerms}
        />
      </div>
    </div>
  );
};
