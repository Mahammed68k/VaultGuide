import React, { useState } from 'react';
import { X, ShieldCheck, Scale, Lock, EyeOff, AlertCircle } from 'lucide-react';

interface TermsPoliciesModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'terms' | 'privacy' | 'security';
  onTabChange?: (tab: 'terms' | 'privacy' | 'security') => void;
}

export const TermsPoliciesModal: React.FC<TermsPoliciesModalProps> = ({ 
  isOpen, 
  onClose,
  initialTab = 'terms',
  onTabChange
}) => {
  const [activeDoc, setActiveDoc] = useState<'terms' | 'privacy' | 'security'>(initialTab);
  const contentScrollRef = React.useRef<HTMLDivElement>(null);

  const handleSelectDoc = (doc: 'terms' | 'privacy' | 'security') => {
    setActiveDoc(doc);
    onTabChange?.(doc);
    contentScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Sync initialTab when opened
  React.useEffect(() => {
    setActiveDoc(initialTab);
  }, [initialTab, isOpen]);

  // Prevent background page scrolling while modal is open
  React.useEffect(() => {
    if (!isOpen) return;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.paddingRight = previousBodyPaddingRight;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-0 lg:p-4 bg-[#fcf8f3] lg:bg-[#fcf8f3]/65 lg:backdrop-blur-[2px] animate-in fade-in duration-200 overscroll-none"
      onClick={onClose}
    >
      <div 
        className="w-full h-full lg:h-auto max-w-full lg:max-w-4xl bg-slate-900 border-0 lg:border lg:border-slate-800 rounded-none lg:rounded-2xl shadow-none lg:shadow-2xl flex flex-col max-h-full lg:max-h-[90vh] overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="terms-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-2.5 min-w-0 pr-2">
            <Scale className="w-5 h-5 text-cyan-400 shrink-0" />
            <div className="min-w-0">
              <h2 id="terms-modal-title" className="text-sm sm:text-base font-bold text-white tracking-tight truncate">
                VaultGuide Compliance &amp; Policies
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 line-clamp-1 sm:line-clamp-none">
                Self-hosted infrastructure guidelines, zero-telemetry commitment, and privacy rights.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="shrink-0 flex flex-wrap sm:flex-nowrap items-center justify-center sm:justify-start gap-1.5 px-3 sm:px-6 py-2.5 sm:py-3 border-b border-slate-800 bg-slate-900/80 text-[11px] sm:text-xs">
          <button
            onClick={() => {
              setActiveDoc('terms');
              onTabChange?.('terms');
            }}
            className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeDoc === 'terms'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <Scale className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Terms</span>
            <span className="hidden sm:inline">Terms of Service</span>
          </button>

          <button
            onClick={() => {
              setActiveDoc('privacy');
              onTabChange?.('privacy');
            }}
            className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeDoc === 'privacy'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <EyeOff className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Privacy Policy</span>
            <span className="hidden sm:inline">Privacy & Telemetry Policy</span>
          </button>

          <button
            onClick={() => {
              setActiveDoc('security');
              onTabChange?.('security');
            }}
            className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeDoc === 'security'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Security</span>
            <span className="hidden sm:inline">Security & Data Sovereignty</span>
          </button>
        </div>

        {/* Document Content Scroll Area */}
        <div ref={contentScrollRef} className="flex-1 p-4 sm:p-6 max-lg:pb-24 overflow-y-auto no-scrollbar overscroll-contain space-y-6 text-xs text-slate-300 leading-relaxed bg-slate-950/40 selection:bg-cyan-500/20 selection:text-cyan-300">
          {activeDoc === 'terms' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-white text-sm">Self-Hosted Architecture Agreement</h3>
                  <p className="text-slate-400 mt-1">
                    Last updated: October 2026. VaultGuide is an open-source deployment framework and operations runbook for self-hosted private cloud instances running on Windows 10/11 hosts.
                  </p>
                </div>
              </div>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white">1. Physical Host Machine & Power Management</h4>
                <p>
                  You (the Operator) maintain full operational responsibility for the host hardware (PC/laptop), thermal stability, uninterruptible power supplies (UPS), and Windows power configuration. The provided <code className="text-cyan-300 font-mono">powercfg</code> scripts ensure 24/7 server responsiveness when plugged into AC power. Operators must verify appropriate laptop ventilation and thermal dissipation.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white">2. Absolute Data Sovereignty & Partition Ownership</h4>
                <p>
                  All files, personal photos, databases, documents, and credentials stored on <code className="text-cyan-300 font-mono">D:\PersonalCloud</code> or equivalent local partitions remain the 100% exclusive property of the Operator. VaultGuide has no backdoors, proprietary licensing restrictions, escrow keys, or access privileges to your data.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white">3. Third-Party Software & Open-Source Licenses</h4>
                <p>
                  VaultGuide orchestrates established third-party open-source software, including:
                </p>
                <ul className="list-disc list-inside space-y-1 pl-2 text-slate-400">
                  <li><strong>Tailscale:</strong> Governed by the Tailscale terms and BSD-3-Clause WireGuard implementations.</li>
                  <li><strong>Nextcloud AIO:</strong> Licensed under GNU Affero General Public License v3.0 (AGPLv3).</li>
                  <li><strong>FileZilla Server:</strong> Licensed under GNU General Public License v2 (GPLv2).</li>
                  <li><strong>Docker Desktop & WSL2:</strong> Subject to Docker subscription and Microsoft WSL terms.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white">4. 3-2-1 Backup & Disaster Recovery Disclaimer</h4>
                <p>
                  While VaultGuide configures resilient local snapshotting and automated Rclone offsite sync, no filesystem is immune to hardware wear, power surges, or mechanical drive failures. The Operator is strongly advised to maintain the 3-2-1 backup pipeline (3 copies of data, across 2 different storage media, with 1 offsite encrypted snapshot).
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white">5. Limitation of Liability</h4>
                <p>
                  VaultGuide and its contributors shall not be held liable for accidental data loss, hardware malfunctions, ISP network disruptions, or unauthorized access resulting from operator misconfigurations (e.g., manually opening public router ports).
                </p>
              </section>
            </div>
          )}

          {activeDoc === 'privacy' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-3">
                <Lock className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-white text-sm">Strict Zero-Telemetry Privacy Policy</h3>
                  <p className="text-slate-400 mt-1">
                    Your personal cloud, your rules. We collect zero analytics, zero logs, zero file metadata, and zero personal credentials.
                  </p>
                </div>
              </div>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white">1. No Central Servers & No Telemetry</h4>
                <p>
                  VaultGuide contains no tracking beacons, Google Analytics, telemetry pingbacks, or diagnostic phone-homes. When you browse files, stream videos, or upload camera photos over your 5G device, all traffic travels strictly point-to-point via WireGuard encryption directly to your home laptop.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white">2. End-to-End Cryptographic Tunneling</h4>
                <p>
                  Traffic between your mobile device and your home server is protected with modern 256-bit WireGuard encryption (ChaCha20-Poly1305 authenticated cipher). Even if you connect through untrusted public Wi-Fi or cellular networks, intermediate routers and ISPs cannot inspect your filenames, photos, or data payloads.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white">3. Local Credentials Storage</h4>
                <p>
                  All authentication details (SFTP server passwords, Nextcloud AIO administrative tokens, Docker container secrets) are generated and stored strictly on your local machine. No credentials ever pass through external servers.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white">4. Client Device Storage & Cookies</h4>
                <p>
                  This web application stores your selected preferences (such as your chosen theme—Dark vs. Light Mode) in your browser’s local storage (<code className="text-cyan-300 font-mono">localStorage</code>). No advertising cookies or cross-site identifiers are ever placed on your device.
                </p>
              </section>
            </div>
          )}

          {activeDoc === 'security' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-white text-sm">Network Security & Hardening Model</h3>
                  <p className="text-slate-400 mt-1">
                    Technical overview of how VaultGuide achieves enterprise security without exposing public router ports.
                  </p>
                </div>
              </div>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white">1. Zero Port Forwarding Principle</h4>
                <p>
                  Traditional self-hosting requires opening router ports 22, 80, or 443 to the open web, exposing your home network to automated bot scans, DDoS attacks, and dictionary brute-force exploits. VaultGuide operates exclusively via encrypted Tailscale WireGuard mesh tunnels, leaving <strong>0 inbound listening ports on your router</strong>.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white">2. Windows Defender Firewall Segmentation</h4>
                <p>
                  The provided automated PowerShell setup scripts bind inbound TCP rules explicitly to local ports and verify that only authenticated Tailscale virtual adapters (<code className="text-cyan-300 font-mono">100.64.0.0/10</code>) can establish socket connections.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white">3. Automatic HTTPS via Tailscale Serve</h4>
                <p>
                  Nextcloud AIO traffic is served with automated Let&apos;s Encrypt TLS certificates provisioned directly by Tailscale MagicDNS. This delivers green padlock HTTPS in mobile browsers without purchasing custom domain names or exposing web ports to ACME challenges.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white">4. Secrets &amp; Token Hygiene (Zero Leaks)</h4>
                <p>
                  In accordance with production hardening standards:
                </p>
                <ul className="list-disc list-inside space-y-1 pl-2 text-slate-400 text-xs">
                  <li><strong>Zero Frontend Secrets:</strong> API secrets, SSH private keys, and Borg passphrases are never stored in client-side code, public bundles, or insecure local storage.</li>
                  <li><strong>Strict Environment Isolation:</strong> Environment keys and root credentials remain strictly confined to the local host machine (<code className="text-cyan-300 font-mono">.env</code> is excluded from git version control).</li>
                  <li><strong>Non-Default Passwords:</strong> Default admin passwords are prohibited during initial onboarding.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white">5. Input Validation &amp; Access Controls</h4>
                <p>
                  Nextcloud and SFTP components implement strict backend authorization:
                </p>
                <ul className="list-disc list-inside space-y-1 pl-2 text-slate-400 text-xs">
                  <li><strong>Parameterized Queries:</strong> Nextcloud PostgreSQL database uses parameterized queries and ORM mappings, eliminating SQL injection vectors.</li>
                  <li><strong>Scope Isolation:</strong> The FileZilla SFTP service mounts strictly to <code className="text-cyan-300 font-mono">D:\PersonalCloud</code>, preventing directory traversal into sensitive system directories (<code className="text-cyan-300 font-mono">C:\Windows</code>).</li>
                  <li><strong>Brute-Force &amp; Rate Limiting:</strong> Failed login attempts trigger exponential backoff penalties.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white">6. Dependency &amp; Runtime Integrity</h4>
                <p>
                  Containers and binaries are pinned to LTS stable releases, scanned for known vulnerabilities, and run under minimal privilege execution policies.
                </p>
              </section>
            </div>
          )}
          {/* Mobile & Tablet Card Footer shown only inside Policies */}
          <div className="lg:hidden pt-2 pb-2">
            <div className="max-w-2xl mx-auto p-5 sm:p-6 bg-[#f5ece1]/85 rounded-2xl border border-[#dfcebd] text-center space-y-4 shadow-xs">
              <div className="inline-flex items-center justify-center gap-2.5">
                <div className="w-8 h-8 rounded-lg overflow-hidden border border-amber-500/40 bg-amber-100/70 flex items-center justify-center p-0.5">
                  <img src="/logo.svg" alt="VaultGuide Logo" className="w-full h-full object-contain" />
                </div>
                <span className="text-base font-bold tracking-tight text-[#2d1c10]">
                  VaultGuide
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-xs font-medium text-[#6b4c35]">
                <button
                  type="button"
                  onClick={() => handleSelectDoc('terms')}
                  className="inline-flex items-center gap-1.5 hover:text-[#2d1c10] transition-colors cursor-pointer"
                >
                  <Scale className="w-3.5 h-3.5 text-amber-800" />
                  <span>Terms</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectDoc('privacy')}
                  className="inline-flex items-center gap-1.5 hover:text-[#2d1c10] transition-colors cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5 text-amber-800" />
                  <span>Privacy Policy</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectDoc('security')}
                  className="inline-flex items-center gap-1.5 hover:text-[#2d1c10] transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-800" />
                  <span>Security</span>
                </button>
              </div>

              <p className="text-[11px] text-[#7d5b3f] leading-relaxed">
                © 2026 VaultGuide Project · All Rights Reserved
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
