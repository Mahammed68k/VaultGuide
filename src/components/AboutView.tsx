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
  ExternalLink,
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
    role: 'Encrypted private mesh network & MagicDNS HTTPS with zero router port forwarding.',
    url: 'https://tailscale.com'
  },
  {
    name: 'FileZilla Server',
    role: 'Ultra-lightweight native Windows SSH/SFTP service for direct raw disk streaming.',
    url: 'https://filezilla-project.org'
  },
  {
    name: 'Nextcloud AIO',
    role: 'Containerized Google Photos & Drive alternative with Memories AI & mobile auto-upload.',
    url: 'https://nextcloud.com'
  },
  {
    name: 'BorgBackup + Rclone',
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
    <div className="max-w-3xl mx-auto pt-2 sm:pt-4 space-y-8 text-[#2d1c10]">
      {/* Page Title & Intro */}
      <div className="space-y-3">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full bg-amber-100 border border-amber-300/80 text-amber-800 flex items-center justify-center shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#2d1c10]">
            About VaultGuide
          </h1>
        </div>
        <p className="text-sm sm:text-[15px] text-[#6b4c35] leading-relaxed">
          VaultGuide is an open-source self-hosted private cloud framework and interactive runbook, built for total data sovereignty.
        </p>
      </div>

      {/* At-a-Glance Highlights Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="p-3.5 bg-[#f5ece1]/80 rounded-xl border border-[#dfcebd] space-y-1.5"
            >
              <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
              <div className="text-xs font-bold text-[#2d1c10] leading-tight">
                {item.label}
              </div>
              <div className="text-[11px] font-mono text-[#7d5b3f] leading-tight">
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
          <h2 className="text-base sm:text-lg font-bold text-[#2d1c10]">
            Choose Your Cloud Stack
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 sm:p-5 bg-white rounded-xl border border-[#dfcebd] flex flex-col justify-between gap-4 shadow-2xs">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <Terminal className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#2d1c10]">Direct SFTP (5 Min)</h3>
                    <span className="text-[11px] font-mono text-[#7d5b3f]">~15 MB RAM · Raw Disk Speed</span>
                  </div>
                </div>
                <p className="text-xs text-[#543924] leading-relaxed">
                  Best for instant 4K video streaming, large raw transfers, and direct drive access from mobile file clients without container overhead.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectOnboarding('sftp')}
                className="w-full inline-flex items-center justify-between px-3.5 py-2 rounded-lg bg-transparent hover:bg-[#f5ece1]/60 border border-[#dfcebd] text-[#2d1c10] text-xs font-bold transition-colors cursor-pointer"
              >
                <span>Open Direct SFTP Guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 bg-white rounded-xl border border-[#dfcebd] flex flex-col justify-between gap-4 shadow-2xs">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <Cloud className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#2d1c10]">Nextcloud AIO</h3>
                    <span className="text-[11px] font-mono text-[#7d5b3f]">Docker + WSL2 · Auto Camera Sync</span>
                  </div>
                </div>
                <p className="text-xs text-[#543924] leading-relaxed">
                  Best if you want a full Google Photos &amp; Drive replacement with automatic 5G photo uploads, web previews, and link sharing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectOnboarding('nextcloud')}
                className="w-full inline-flex items-center justify-between px-3.5 py-2 rounded-lg bg-[#f5ece1] hover:bg-amber-100 border border-[#dfcebd] text-[#2d1c10] text-xs font-bold transition-colors cursor-pointer"
              >
                <span>Open Nextcloud AIO Guide</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-800" />
              </button>
            </div>
          </div>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base sm:text-lg font-bold text-[#2d1c10]">
            Our mission
          </h2>
          <p className="text-sm text-[#543924] leading-relaxed">
            Personal cloud storage should be simple, private, and free of recurring cloud storage fees. VaultGuide contains zero telemetry, zero central servers, and requires zero open router ports—all setup instructions and automation scripts are public on GitHub so anyone can inspect, audit, improve, or fork them.
          </p>
        </section>

        {/* Powered-By Open-Source Stack */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-800 shrink-0" />
            <h2 className="text-base sm:text-lg font-bold text-[#2d1c10]">
              Powered-By Open-Source Stack
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {OPEN_SOURCE_STACK.map((tool) => (
              <a
                key={tool.name}
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 bg-[#f5ece1]/65 hover:bg-[#f5ece1] rounded-xl border border-[#dfcebd] flex flex-col justify-between gap-1.5 transition-colors group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#2d1c10] group-hover:text-amber-900">
                    {tool.name}
                  </span>
                  <ExternalLink className="w-3 h-3 text-[#8c6b51] group-hover:text-amber-800 shrink-0" />
                </div>
                <p className="text-xs text-[#6b4c35] leading-relaxed">
                  {tool.role}
                </p>
              </a>
            ))}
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
