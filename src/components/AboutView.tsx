import React from 'react';
import {
  Info,
  Home,
  ShieldCheck,
  Scale,
  Lock,
  Star,
  Server,
  HardDrive,
  Cloud,
  Terminal,
  ArrowRight,
  ArrowUpRight,
  Layers
} from 'lucide-react';
import { ActiveTab } from '../types';

interface AboutViewProps {
  onSelectTab: (tab: ActiveTab) => void;
  onSelectOnboarding: (engine: 'sftp' | 'nextcloud') => void;
  onOpenTerms: (tab: 'terms' | 'privacy' | 'security') => void;
}

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    label: 'Zero Open Ports',
    sub: 'WireGuard Mesh VPN'
  },
  {
    icon: Server,
    label: '~15 MB RAM',
    sub: 'Direct SFTP Profile'
  },
  {
    icon: HardDrive,
    label: '100% Local Disk',
    sub: 'D:\\PersonalCloud'
  },
  {
    icon: Lock,
    label: '256-Bit Encrypted',
    sub: 'ChaCha20-Poly1305'
  }
];

const OPEN_SOURCE_STACK = [
  {
    name: 'Tailscale WireGuard',
    tag: 'MESH VPN',
    domain: 'tailscale.com',
    icon: ShieldCheck,
    accent: {
      iconBox: 'bg-gradient-to-br from-emerald-100 to-emerald-50 border-emerald-300/80 text-emerald-700',
      glow: 'bg-emerald-200/50',
      stripe: 'from-emerald-400 via-teal-400 to-emerald-300'
    },
    role: 'Encrypted private mesh network & MagicDNS HTTPS with zero router port forwarding.',
    url: 'https://tailscale.com'
  },
  {
    name: 'FileZilla Server',
    tag: 'SFTP ENGINE',
    domain: 'filezilla-project.org',
    icon: Terminal,
    accent: {
      iconBox: 'bg-gradient-to-br from-amber-100 to-amber-50 border-amber-300/80 text-amber-800',
      glow: 'bg-amber-200/55',
      stripe: 'from-amber-400 via-orange-400 to-amber-300'
    },
    role: 'Ultra-lightweight native Windows SSH/SFTP service for direct raw disk streaming.',
    url: 'https://filezilla-project.org'
  },
  {
    name: 'Nextcloud AIO',
    tag: 'DOCKER CLOUD',
    domain: 'nextcloud.com',
    icon: Cloud,
    accent: {
      iconBox: 'bg-gradient-to-br from-cyan-100 to-sky-50 border-cyan-300/80 text-cyan-800',
      glow: 'bg-cyan-200/50',
      stripe: 'from-sky-400 via-cyan-500 to-teal-400'
    },
    role: 'Containerized Google Photos & Drive alternative with Memories AI & mobile auto-upload.',
    url: 'https://nextcloud.com'
  },
  {
    name: 'BorgBackup + Rclone',
    tag: '3-2-1 BACKUP',
    domain: 'borgbackup.org',
    icon: HardDrive,
    accent: {
      iconBox: 'bg-gradient-to-br from-orange-100 to-amber-50 border-orange-300/80 text-orange-800',
      glow: 'bg-orange-200/50',
      stripe: 'from-orange-400 via-amber-500 to-yellow-400'
    },
    role: 'Deduplicated local snapshots and automated offsite 3-2-1 encrypted object storage sync.',
    url: 'https://www.borgbackup.org'
  }
];

export const AboutView: React.FC<AboutViewProps> = ({
  onSelectTab,
  onSelectOnboarding,
  onOpenTerms
}) => {
  return (
    <div className="max-w-3xl mx-auto pt-2 min-[520px]:pt-4 space-y-8 text-[#2d1c10]">
      {/* Page Title & Intro */}
      <div className="space-y-3">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full bg-amber-100 border border-amber-300/80 text-amber-800 flex items-center justify-center shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <h1 className="text-3xl min-[520px]:text-4xl font-extrabold tracking-tight text-[#2d1c10]">
            About VaultGuide
          </h1>
        </div>
        <p className="text-sm min-[520px]:text-[15px] text-[#6b4c35] leading-relaxed">
          VaultGuide is an open-source self-hosted private cloud framework and interactive runbook, built for total data sovereignty.
        </p>
      </div>

      {/* At-a-Glance Highlights Strip */}
      <div className="grid grid-cols-2 min-[520px]:grid-cols-4 gap-2.5 md:gap-3">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="p-3 min-[520px]:max-md:p-2.5 md:p-3.5 bg-[#f5ece1]/80 rounded-xl border border-[#dfcebd] space-y-1.5 min-w-0"
            >
              <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
              <div className="text-xs min-[520px]:max-md:text-[11px] font-bold text-[#2d1c10] leading-tight">
                {item.label}
              </div>
              <div className="text-[11px] min-[520px]:max-md:text-[9.5px] font-mono text-[#7d5b3f] leading-tight break-words">
                {item.sub}
              </div>
            </div>
          );
        })}
      </div>

      {/* Editorial Sections */}
      <div className="space-y-6">
        <section className="space-y-1.5">
          <h2 className="text-base sm:text-lg font-bold text-[#2d1c10]">
            What is VaultGuide?
          </h2>
          <p className="text-sm text-[#543924] leading-relaxed">
            VaultGuide is a free, open-source private cloud deployment guide for Windows 10 and 11 PCs or laptops. It combines lightweight Direct SFTP (FileZilla Server) and Nextcloud All-in-One (Docker + WSL2) with Tailscale WireGuard encryption and automated 3-2-1 backups for fast, secure 5G mobile access.
          </p>
        </section>

        {/* SFTP vs. Nextcloud Quick Picker */}
        <section className="space-y-3">
          <h2 className="text-base min-[520px]:text-lg font-bold text-[#2d1c10]">
            Choose Your Cloud Stack
          </h2>
          <div className="grid grid-cols-1 min-[520px]:grid-cols-2 gap-3.5 md:gap-4">
            <div className="group relative overflow-hidden p-4 sm:p-5 md:p-6 bg-gradient-to-b from-white via-[#fffdfa] to-[#fcf6ee] rounded-2xl border border-[#dfcebd] hover:border-amber-400/80 flex flex-col justify-between gap-5 shadow-[0_8px_24px_rgba(45,28,16,0.06),inset_0_1px_0_rgba(255,255,255,1)] hover:shadow-[0_14px_32px_rgba(180,83,9,0.12),inset_0_1px_0_rgba(255,255,255,1)] hover:-translate-y-0.5 transition-all duration-300">
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-amber-400 via-amber-500 to-orange-400" />
              <span aria-hidden="true" className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full bg-amber-200/45 blur-2xl opacity-60 group-hover:opacity-90 transition-opacity duration-300" />

              <div className="relative z-10 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-100 to-amber-50 border border-amber-300/80 text-amber-800 flex items-center justify-center shrink-0 shadow-[0_2px_8px_rgba(180,83,9,0.1),inset_0_1px_0_rgba(255,255,255,0.9)] group-hover:scale-105 transition-transform duration-300">
                    <Terminal className="w-4.5 h-4.5" />
                  </div>
                  <span className="text-[9.5px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-amber-300/80 bg-amber-50 text-amber-800 shrink-0">
                    Lightweight
                  </span>
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#2d1c10] leading-tight">
                    Direct SFTP (5 Min)
                  </h3>
                  <span className="text-[11px] font-mono text-[#7d5b3f] block mt-0.5">
                    ~15 MB RAM · Raw Disk Speed
                  </span>
                </div>
                <p className="text-[12.5px] text-[#543924] leading-relaxed">
                  Best for instant 4K video streaming, large raw transfers, and direct drive access from mobile file clients without container overhead.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectOnboarding('sftp')}
                className="relative z-10 group/btn w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-gradient-to-b from-amber-700 to-amber-800 hover:from-amber-600 hover:to-amber-700 border border-amber-800/85 text-[#fffaf4] text-xs font-bold shadow-[0_4px_14px_rgba(180,83,9,0.22),inset_0_1px_0_rgba(255,255,255,0.25)] transition-all duration-200 cursor-pointer active:scale-[0.99]"
              >
                <span>Open Direct SFTP Guide</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-100 group-hover/btn:translate-x-0.5 transition-transform duration-200 shrink-0" />
              </button>
            </div>

            <div className="group relative overflow-hidden p-4 sm:p-5 md:p-6 bg-gradient-to-b from-white via-[#fffdfa] to-[#f8fbfb] rounded-2xl border border-[#dfcebd] hover:border-cyan-400/80 flex flex-col justify-between gap-5 shadow-[0_8px_24px_rgba(45,28,16,0.06),inset_0_1px_0_rgba(255,255,255,1)] hover:shadow-[0_14px_32px_rgba(14,116,144,0.12),inset_0_1px_0_rgba(255,255,255,1)] hover:-translate-y-0.5 transition-all duration-300">
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-sky-400 via-cyan-500 to-teal-400" />
              <span aria-hidden="true" className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full bg-cyan-200/45 blur-2xl opacity-60 group-hover:opacity-90 transition-opacity duration-300" />

              <div className="relative z-10 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-100 to-sky-50 border border-cyan-300/80 text-cyan-800 flex items-center justify-center shrink-0 shadow-[0_2px_8px_rgba(14,116,144,0.1),inset_0_1px_0_rgba(255,255,255,0.9)] group-hover:scale-105 transition-transform duration-300">
                    <Cloud className="w-4.5 h-4.5" />
                  </div>
                  <span className="text-[9.5px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-cyan-300/80 bg-cyan-50 text-cyan-800 shrink-0">
                    Full Suite
                  </span>
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#2d1c10] leading-tight">
                    Nextcloud AIO
                  </h3>
                  <span className="text-[11px] font-mono text-[#7d5b3f] block mt-0.5">
                    Docker + WSL2 · Auto Camera Sync
                  </span>
                </div>
                <p className="text-[12.5px] text-[#543924] leading-relaxed">
                  Best if you want a full Google Photos &amp; Drive replacement with automatic 5G photo uploads, web previews, and link sharing.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectOnboarding('nextcloud')}
                className="relative z-10 group/btn w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-gradient-to-b from-amber-700 to-amber-800 hover:from-amber-600 hover:to-amber-700 border border-amber-800/85 text-[#fffaf4] text-xs font-bold shadow-[0_4px_14px_rgba(180,83,9,0.22),inset_0_1px_0_rgba(255,255,255,0.25)] transition-all duration-200 cursor-pointer active:scale-[0.99]"
              >
                <span>Open Nextcloud AIO Guide</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-100 group-hover/btn:translate-x-0.5 transition-transform duration-200 shrink-0" />
              </button>
            </div>
          </div>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base min-[520px]:text-lg font-bold text-[#2d1c10]">
            Our mission
          </h2>
          <p className="text-sm text-[#543924] leading-relaxed">
            Personal cloud storage should be simple, private, and free of recurring cloud storage fees. VaultGuide contains zero telemetry, zero central servers, and requires zero open router ports—all setup instructions and automation scripts are public on GitHub so anyone can inspect, audit, improve, or fork them.
          </p>
        </section>

        {/* Powered-By Open-Source Stack */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-100 to-amber-50 border border-amber-300/75 text-amber-800 flex items-center justify-center shrink-0 shadow-2xs">
                <Layers className="w-4 h-4" />
              </div>
              <h2 className="text-base min-[520px]:text-lg font-bold text-[#2d1c10] truncate">
                Powered-By Open-Source Stack
              </h2>
            </div>
            <span className="hidden min-[440px]:inline text-[10px] font-mono font-semibold uppercase tracking-wider text-[#8c6b51] shrink-0">
              4 Core Engines
            </span>
          </div>

          <div className="grid grid-cols-1 min-[520px]:grid-cols-2 gap-3 md:gap-3.5">
            {OPEN_SOURCE_STACK.map((tool) => {
              const ToolIcon = tool.icon;
              return (
                <a
                  key={tool.name}
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative overflow-hidden p-4 min-[520px]:max-md:p-3.5 md:p-4.5 bg-gradient-to-b from-white to-[#fcf7f0] hover:to-[#fffaf3] rounded-2xl border border-[#dfcebd] hover:border-amber-400/80 flex flex-col justify-between gap-3.5 shadow-[0_4px_16px_rgba(45,28,16,0.045),inset_0_1px_0_rgba(255,255,255,1)] hover:shadow-[0_12px_28px_rgba(180,83,9,0.11),inset_0_1px_0_rgba(255,255,255,1)] hover:-translate-y-0.5 transition-all duration-300"
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r opacity-75 group-hover:opacity-100 transition-opacity duration-300 ${tool.accent.stripe}`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-10 -right-10 w-24 h-24 rounded-full blur-2xl opacity-0 group-hover:opacity-75 transition-opacity duration-300 ${tool.accent.glow}`}
                  />

                  <div className="relative z-10 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 md:gap-2.5 min-w-0">
                        <div className={`w-8 h-8 md:w-9 md:h-9 rounded-xl border flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] group-hover:scale-105 transition-transform duration-300 ${tool.accent.iconBox}`}>
                          <ToolIcon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[13px] md:text-[13.5px] font-bold text-[#2d1c10] group-hover:text-amber-900 leading-tight block transition-colors">
                            {tool.name}
                          </span>
                          <span className="text-[9.5px] font-mono font-semibold uppercase tracking-wider text-[#8c6b51] block mt-0.5">
                            {tool.tag}
                          </span>
                        </div>
                      </div>
                      <span className="w-7 h-7 rounded-full border border-[#e6d7c5] bg-[#fcf8f3] group-hover:bg-amber-100 group-hover:border-amber-300/80 flex items-center justify-center shrink-0 transition-all duration-200">
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#8c6b51] group-hover:text-amber-800 group-hover:translate-x-[1px] group-hover:-translate-y-[1px] transition-transform duration-200" />
                      </span>
                    </div>
                    <p className="text-xs text-[#5d402a] leading-relaxed">
                      {tool.role}
                    </p>
                  </div>

                  <div className="relative z-10 pt-2.5 border-t border-[#efe4d6] flex items-center justify-between gap-2 text-[10.5px] font-mono">
                    <span className="text-[#8c6b51] truncate">{tool.domain}</span>
                    <span className="text-[#7d5b3f] group-hover:text-amber-800 font-semibold shrink-0 transition-colors">
                      Explore site
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base sm:text-lg font-bold text-[#2d1c10]">
            Who builds it?
          </h2>
          <p className="text-sm text-[#543924] leading-relaxed">
            VaultGuide is a personal open-source project, not a commercial hosting company. It is created and maintained independently, with contributions, bug reports, and ideas always welcome on{' '}
            <a
              href="https://github.com/Mahammed68k/VaultGuide"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-800 underline underline-offset-2 hover:text-amber-950 font-medium"
            >
              GitHub
            </a>
            .
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base sm:text-lg font-bold text-[#2d1c10]">
            What this website is for
          </h2>
          <p className="text-sm text-[#543924] leading-relaxed">
            This website is the home and interactive setup companion for VaultGuide. It explains the network topology, walks through 5-minute Direct SFTP and Nextcloud AIO deployments, provides PowerShell firewall and power scripts, and details 3-2-1 recovery playbooks. Official source files live in the{' '}
            <a
              href="https://github.com/Mahammed68k/VaultGuide"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-800 underline underline-offset-2 hover:text-amber-950 font-medium"
            >
              GitHub repository
            </a>
            .
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base sm:text-lg font-bold text-[#2d1c10]">
            Supporting the project
          </h2>
          <p className="text-sm text-[#543924] leading-relaxed">
            VaultGuide is maintained in spare time and kept free for everyone. If you enjoy using it, you can star the repository on GitHub, share it with friends, or report issues and suggestions.
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href="https://github.com/Mahammed68k/VaultGuide"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-colors shadow-2xs"
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>Star on GitHub</span>
            </a>
          </div>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base sm:text-lg font-bold text-[#2d1c10]">
            Infrastructure disclaimer
          </h2>
          <p className="text-sm text-[#543924] leading-relaxed">
            VaultGuide does not host or store any personal files on this website or on external servers. Everything runs locally on your own hardware and chosen backup storage, and operators remain responsible for device maintenance, power configuration, and backup verification.
          </p>
        </section>
      </div>

      {/* Rounded Bottom Footer Card matching reference */}
      <div className="pt-2">
        <div className="p-6 sm:p-7 bg-[#f5ece1] rounded-2xl border border-[#dfcebd] text-center space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs sm:text-sm font-medium text-[#543924]">
            <button
              type="button"
              onClick={() => onSelectTab('overview')}
              className="inline-flex items-center gap-1.5 hover:text-[#2d1c10] transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-amber-800" />
              <span>Home</span>
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 text-[#2d1c10] font-semibold cursor-pointer"
            >
              <Info className="w-3.5 h-3.5 text-amber-800" />
              <span>About</span>
            </button>
            <a
              href="https://github.com/Mahammed68k/VaultGuide"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#2d1c10] transition-colors"
            >
              <Star className="w-3.5 h-3.5 text-amber-800" />
              <span>GitHub</span>
            </a>
            <button
              type="button"
              onClick={() => onOpenTerms('privacy')}
              className="inline-flex items-center gap-1.5 hover:text-[#2d1c10] transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-800" />
              <span>Privacy Policy</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenTerms('terms')}
              className="inline-flex items-center gap-1.5 hover:text-[#2d1c10] transition-colors cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5 text-amber-800" />
              <span>Terms</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenTerms('security')}
              className="inline-flex items-center gap-1.5 hover:text-[#2d1c10] transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-amber-800" />
              <span>Security</span>
            </button>
          </div>

          <p className="text-xs text-[#7d5b3f] leading-relaxed">
            © 2026 VaultGuide Project · Open-source self-hosted private cloud guide.
          </p>
        </div>
      </div>
    </div>
  );
};
