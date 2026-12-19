import React, { useState, useEffect, useRef } from 'react';
import { 
  RefreshCw, 
  Copy, 
  Check, 
  Flame,
  FileX,
  AlertTriangle,
  ChevronDown,
  HelpCircle
} from 'lucide-react';

export type BackupScenarioTab = 'troubleshooting' | 'ssdFail' | 'accidental' | 'ransomware';

interface BackupSimulatorViewProps {
  activeScenario?: BackupScenarioTab;
  onScenarioChange?: (scenario: BackupScenarioTab) => void;
}

const SCENARIO_TABS: { id: BackupScenarioTab; label: string }[] = [
  { id: 'troubleshooting', label: 'Troubleshooting & Reference' },
  { id: 'ssdFail', label: 'Laptop Drive Failure' },
  { id: 'accidental', label: 'Accidental Deletion' },
  { id: 'ransomware', label: 'Ransomware Attack' }
];

const SCENARIO_CAPSULE_POSITIONS = [
  'translate-x-0 translate-y-0 min-[520px]:translate-x-0 min-[520px]:translate-y-0',
  'translate-x-full translate-y-0 min-[520px]:translate-x-full min-[520px]:translate-y-0',
  'translate-x-0 translate-y-full min-[520px]:translate-x-[200%] min-[520px]:translate-y-0',
  'translate-x-full translate-y-full min-[520px]:translate-x-[300%] min-[520px]:translate-y-0'
] as const;

export const BackupSimulatorView: React.FC<BackupSimulatorViewProps> = ({
  activeScenario = 'troubleshooting',
  onScenarioChange
}) => {
  const [selectedScenario, setSelectedScenario] = useState<BackupScenarioTab>(activeScenario);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);
  const [pressedIndex, setPressedIndex] = useState<number | null>(null);
  const [isMorphing, setIsMorphing] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragPreviewIndex, setDragPreviewIndex] = useState<number | null>(null);

  const tabTrackRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; index: number } | null>(null);
  const didDragRef = useRef<boolean>(false);

  useEffect(() => {
    setSelectedScenario(activeScenario);
    setExpandedStep(null);
  }, [activeScenario]);

  const activeScenarioIndex = Math.max(0, SCENARIO_TABS.findIndex((t) => t.id === selectedScenario));
  const visualScenarioIndex = dragPreviewIndex !== null ? dragPreviewIndex : activeScenarioIndex;

  useEffect(() => {
    setIsMorphing(true);
    const timer = window.setTimeout(() => setIsMorphing(false), 260);
    return () => window.clearTimeout(timer);
  }, [activeScenarioIndex]);

  const getScenarioIndexFromPointer = (clientX: number, clientY: number): number => {
    const track = tabTrackRef.current;
    if (!track) return activeScenarioIndex;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return activeScenarioIndex;

    const cols = window.innerWidth >= 520 ? 4 : 2;
    const rows = Math.ceil(SCENARIO_TABS.length / cols);

    const relX = Math.min(0.9999, Math.max(0, (clientX - rect.left) / rect.width));
    const relY = Math.min(0.9999, Math.max(0, (clientY - rect.top) / rect.height));

    const col = Math.floor(relX * cols);
    const row = Math.floor(relY * rows);
    return Math.min(SCENARIO_TABS.length - 1, Math.max(0, row * cols + col));
  };

  const handleTabTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const startIdx = getScenarioIndexFromPointer(e.clientX, e.clientY);
    dragStartRef.current = { x: e.clientX, y: e.clientY, index: startIdx };
    didDragRef.current = false;
    setPressedIndex(startIdx);
  };

  const handleTabTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const distance = Math.hypot(dx, dy);

    // On touch devices, yield immediately to vertical page scrolling
    if (!didDragRef.current && e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
      dragStartRef.current = null;
      setPressedIndex(null);
      return;
    }

    if (!didDragRef.current && distance > 8) {
      didDragRef.current = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    }

    if (didDragRef.current) {
      const targetIdx = getScenarioIndexFromPointer(e.clientX, e.clientY);
      setPressedIndex(targetIdx);
      setDragPreviewIndex(targetIdx);
    }
  };

  const handleTabTrackPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (start && didDragRef.current) {
      const dx = e.clientX - start.x;
      let targetIdx = getScenarioIndexFromPointer(e.clientX, e.clientY);
      if (targetIdx === start.index && Math.abs(dx) >= 24) {
        const step = dx > 0 ? 1 : -1;
        targetIdx = (start.index + step + SCENARIO_TABS.length) % SCENARIO_TABS.length;
      }
      const nextScenario = SCENARIO_TABS[targetIdx]?.id;
      if (nextScenario && nextScenario !== selectedScenario) {
        handleScenarioChange(nextScenario);
      }
    }

    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    dragStartRef.current = null;
    setIsDragging(false);
    setPressedIndex(null);
    setDragPreviewIndex(null);
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 0);
  };

  const toggleStep = (idx: number) => {
    setExpandedStep(prev => (prev === idx ? null : idx));
  };

  const handleScenarioChange = (scenario: BackupScenarioTab) => {
    setSelectedScenario(scenario);
    setExpandedStep(null);
    onScenarioChange?.(scenario);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const scenarios = {
    ssdFail: {
      title: 'Host Laptop SSD / Hardware Failure',
      icon: Flame,
      severity: 'Complete Hardware Loss',
      description: 'Your host laptop internal SSD dies completely or the laptop is stolen or physically damaged.',
      restorationSteps: [
        {
          step: '1. Set up clean replacement PC or Laptop',
          detail: 'Install Windows 11 and Docker Desktop with WSL2 engine.',
          command: 'winget install Docker.DockerDesktop'
        },
        {
          step: '2. Verify Backup Source Reachability',
          detail: 'Confirm your local Tailscale daemon is connected and verify your offsite cloud bucket or external drive (E:\\NextcloudBorgBackup) shows readable backup folders before pulling or overwriting anything.',
          command: 'tailscale status --peers=false; C:\\rclone\\rclone.exe lsd b2-cloud:my-vault-borg-backups'
        },
        {
          step: '3. Connect External Backup Drive or Pull from Cloud',
          detail: 'Plug in external USB drive (E:\\NextcloudBorgBackup) containing Borg archives, OR pull latest chunks via Rclone from Backblaze B2/S3.',
          command: 'C:\\rclone\\rclone.exe sync b2-cloud:my-vault-borg-backups/NextcloudBorgBackup E:\\NextcloudBorgBackup --transfers 8'
        },
        {
          step: '4. Deploy clean Nextcloud AIO Mastercontainer',
          detail: 'Deploy docker-compose.yml on the new PC.',
          command: 'docker compose up -d'
        },
        {
          step: '5. Decrypt & Restore in AIO Web Panel',
          detail: 'Navigate to https://localhost:8080, point backup path to E:\\NextcloudBorgBackup, input your Borg Encryption Password, and click "Restore Selected Backup".',
          command: '# Done via AIO Web GUI: Automatically restores PostgreSQL database, Redis cache, and all user files.'
        }
      ]
    },
    accidental: {
      title: 'Accidental Folder Deletion on Host Drive',
      icon: FileX,
      severity: 'User Error',
      description: 'A 50GB photo directory on D:\\PersonalCloud was accidentally deleted or overwritten.',
      restorationSteps: [
        {
          step: '1. Check Nextcloud Deleted Files (Trashbin)',
          detail: 'Nextcloud preserves deleted files with original folder structures and version history for 30 days.',
          command: '# Open Web UI -> Deleted files tab -> Click "Restore" on the target folder'
        },
        {
          step: '2. List & Restore from Last Night\'s Borg Snapshot',
          detail: 'If emptied from trashbin, verify a timestamped snapshot from before the deletion exists in Borg before restoring.',
          command: 'docker exec -it nextcloud-aio-borgbackup borg list /mnt/borgbackup'
        }
      ]
    },
    ransomware: {
      title: 'Ransomware Infection on Host Windows OS',
      icon: AlertTriangle,
      severity: 'System Compromise',
      description: 'Malware encrypts your C:\\ and D:\\ drives. However, Borg archives and cloud objects are append-only/versioned.',
      restorationSteps: [
        {
          step: '1. Isolate Network & Disconnect Tailscale',
          detail: 'Immediately disconnect the infected host from Tailscale and stop FileZilla Server so malware cannot reach peer devices or modify active sync targets.',
          command: '& "C:\\Program Files\\Tailscale\\tailscale.exe" down; Stop-Service -Name "filezilla-server" -Force -ErrorAction SilentlyContinue'
        },
        {
          step: '2. Wipe System Completely',
          detail: 'Reformat drives cleanly with a fresh Windows installation to purge malware.',
          command: '# Fresh Windows ISO installation'
        },
        {
          step: '3. Verify Cloud Object Lock / Immutability',
          detail: 'Confirm Backblaze B2 / AWS S3 Object Lock is protecting historical offsite snapshots, then pull a clean copy to an isolated recovery folder.',
          command: 'C:\\rclone\\rclone.exe lsd b2-cloud:my-vault-borg-backups; C:\\rclone\\rclone.exe sync b2-cloud:my-vault-borg-backups E:\\CleanRecovery'
        },
        {
          step: '4. Decrypt Clean Snapshot',
          detail: 'Restore from the known uninfected timestamp in Borg.',
          command: '# Select snapshot from date preceding infection in Nextcloud AIO panel'
        }
      ]
    }
  };

  const faqs = [
    {
      id: 'faq-1',
      question: 'Mobile client says "Connection Timed Out" when connecting over 5G',
      answer: 'Ensure both your mobile device and host laptop have Tailscale toggled ON and are logged into the same Tailnet account. Also check that your Windows Defender Firewall has an Inbound rule allowing TCP Port 22 (for SFTP) or Port 443 (for Tailscale Serve).',
      command: 'Get-NetFirewallRule -DisplayName "*FileZilla*"'
    },
    {
      id: 'faq-2',
      question: 'Nextcloud Web shows "Access through untrusted domain"',
      answer: 'This happens when accessing Nextcloud using a domain not yet listed in the trusted_domains array in config.php. When using Tailscale Serve, requests arrive via localhost or your MagicDNS domain name.',
      command: 'docker exec -it nextcloud-aio-nextcloud php occ config:system:set trusted_domains 2 --value="your-laptop.your-tailnet.ts.net"'
    },
    {
      id: 'faq-3',
      question: 'External files copied directly to Drive D: do not appear in Nextcloud',
      answer: 'Nextcloud indexes files inside an internal PostgreSQL database catalog for high performance. If you add or edit files externally (e.g. through FileZilla SFTP or Windows Explorer), run the OCC files scan command to sync the database.',
      command: 'docker exec -it nextcloud-aio-nextcloud php occ files:scan --all'
    },
    {
      id: 'faq-4',
      question: 'Docker Desktop / WSL2 uses too much RAM on the host laptop',
      answer: 'By default, WSL2 can consume up to 50% of total host RAM. You can cap WSL2 memory to 3GB or 4GB by creating a .wslconfig file in your Windows user directory (C:\\Users\\<Username>\\.wslconfig).',
      command: '[wsl2]\nmemory=3GB\nprocessors=2'
    },
    {
      id: 'faq-5',
      question: 'Laptop goes to sleep after 30 minutes even though lid is closed',
      answer: 'Windows Modern Standby (S0) can trigger sleep even when plugged in. Run the powercfg standby disable command and verify "Choose what closing the lid does" is set to "Do Nothing".',
      command: 'powercfg /change standby-timeout-ac 0'
    }
  ];

  const activeScenarioData = selectedScenario !== 'troubleshooting' ? scenarios[selectedScenario] : null;

  return (
    <div className="space-y-10 text-[#2d1c10]">
      {/* Header */}
      <section className="w-full space-y-2 border-b border-[#dfcebd] pb-4 text-center lg:text-left">
        <h1 className="w-full text-2xl sm:text-3xl font-bold tracking-tight text-[#2d1c10]">
          3-2-1 Automated Backup Strategy &amp; Recovery Playbook
        </h1>

        <p className="w-full max-w-none text-sm text-[#6b4c35] leading-relaxed text-justify">
          Hosting on local hardware carries physical risks (drive wear, hardware failure). By combining Nextcloud AIO&apos;s transactional BorgBackup engine with automated Rclone cloud object sync, you ensure complete resilience against data loss.
        </p>
      </section>

      {/* Service Health & Readiness Checks (Upgraded PowerShell Commands with working Copy) */}
      <section className="p-4 min-[520px]:p-6 md:p-7 bg-[#fcf8f3] rounded-2xl border border-[#dfcebd] space-y-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[#c2410c] font-mono font-bold text-base min-[520px]:text-lg leading-none select-none">&gt;_</span>
            <h2 className="text-sm min-[520px]:text-base md:text-lg font-bold text-[#2d1c10] tracking-tight">
              Service Health &amp; Readiness Checks
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#7d5b3f] mt-1 leading-relaxed">
            Run these read-only checks in <strong>PowerShell</strong> to confirm that your SFTP listener, Nextcloud container, and Tailscale proxy are active before troubleshooting or restoring:
          </p>
        </div>

        <div className="grid grid-cols-1 min-[520px]:grid-cols-3 gap-2.5 md:gap-3 lg:gap-4 pt-1">
          {/* Card 1: FileZilla SFTP (Port 22) */}
          <div className="bg-white rounded-xl border border-[#dfcebd] p-4 min-[520px]:p-3 md:p-4 lg:p-5 flex flex-col justify-between shadow-xs transition-shadow hover:shadow-sm min-w-0">
            <div>
              <div className="flex items-start justify-between gap-1.5 min-[520px]:gap-2">
                <span className="text-xs min-[520px]:text-[11px] md:text-xs lg:text-sm font-bold text-[#2d1c10] leading-snug">
                  FileZilla SFTP (Port 22)
                </span>
                <span className="text-[10px] min-[520px]:max-md:text-[9px] font-bold px-2 min-[520px]:max-md:px-1.5 py-0.5 rounded-full border border-[#fcd34d] bg-[#fef3c7] text-[#b45309] tracking-wider shrink-0">
                  TCP
                </span>
              </div>

              <div className="my-4 min-[520px]:my-3.5 lg:my-4">
                <code className="no-box font-mono text-[11px] min-[520px]:text-[10px] md:text-[10.5px] lg:text-xs text-[#92400e] block select-all break-words leading-relaxed !bg-transparent !border-0 !p-0 !shadow-none !rounded-none">
                  Get-NetTCPConnection -LocalPort 22 -State Listen -ErrorAction SilentlyContinue
                </code>
              </div>
            </div>

            <button
              type="button"
              onClick={() => copyToClipboard('Get-NetTCPConnection -LocalPort 22 -State Listen -ErrorAction SilentlyContinue', 'verify-port22')}
              className="w-full py-2.5 min-[520px]:py-2 lg:py-2.5 px-3 min-[520px]:px-2 lg:px-3 rounded-xl border border-[#fde68a] bg-[#fffbeb] hover:bg-[#fef3c7] text-[#92400e] text-xs min-[520px]:text-[11px] lg:text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-[0.99] whitespace-nowrap"
              title="Copy PowerShell port 22 check"
            >
              {copiedId === 'verify-port22' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="text-emerald-700">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#b45309] shrink-0" />
                  <span>Copy port check</span>
                </>
              )}
            </button>
          </div>

          {/* Card 2: Nextcloud Master (8080) */}
          <div className="bg-white rounded-xl border border-[#dfcebd] p-4 min-[520px]:p-3 md:p-4 lg:p-5 flex flex-col justify-between shadow-xs transition-shadow hover:shadow-sm min-w-0">
            <div>
              <div className="flex items-start justify-between gap-1.5 min-[520px]:gap-2">
                <span className="text-xs min-[520px]:text-[11px] md:text-xs lg:text-sm font-bold text-[#2d1c10] leading-snug">
                  Nextcloud Master (8080)
                </span>
                <span className="text-[10px] min-[520px]:max-md:text-[9px] font-bold px-2 min-[520px]:max-md:px-1.5 py-0.5 rounded-full border border-[#a5f3fc] bg-[#cffafe] text-[#0e7490] tracking-wider shrink-0">
                  CONTAINER
                </span>
              </div>

              <div className="my-4 min-[520px]:my-3.5 lg:my-4">
                <code className="no-box font-mono text-[11px] min-[520px]:text-[10px] md:text-[10.5px] lg:text-xs text-[#0e7490] block select-all break-words leading-relaxed !bg-transparent !border-0 !p-0 !shadow-none !rounded-none">
                  docker ps --filter &quot;name=nextcloud&quot; --format &quot;table &#123;&#123;.Names&#125;&#125;\t&#123;&#123;.Status&#125;&#125;\t&#123;&#123;.Ports&#125;&#125;&quot;
                </code>
              </div>
            </div>

            <button
              type="button"
              onClick={() => copyToClipboard('docker ps --filter "name=nextcloud" --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"', 'verify-docker')}
              className="w-full py-2.5 min-[520px]:py-2 lg:py-2.5 px-3 min-[520px]:px-2 lg:px-3 rounded-xl border border-[#a5f3fc] bg-[#ecfeff] hover:bg-[#cffafe] text-[#0e7490] text-xs min-[520px]:text-[11px] lg:text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-[0.99] whitespace-nowrap"
              title="Copy Nextcloud container check"
            >
              {copiedId === 'verify-docker' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="text-emerald-700">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#0e7490] shrink-0" />
                  <span>Copy docker ps</span>
                </>
              )}
            </button>
          </div>

          {/* Card 3: Tailscale Serve (Port 443) */}
          <div className="bg-white rounded-xl border border-[#dfcebd] p-4 min-[520px]:p-3 md:p-4 lg:p-5 flex flex-col justify-between shadow-xs transition-shadow hover:shadow-sm min-w-0">
            <div>
              <div className="flex items-start justify-between gap-1.5 min-[520px]:gap-2">
                <span className="text-xs min-[520px]:text-[11px] md:text-xs lg:text-sm font-bold text-[#2d1c10] leading-snug">
                  Tailscale Serve (Port 443)
                </span>
                <span className="text-[10px] min-[520px]:max-md:text-[9px] font-bold px-2 min-[520px]:max-md:px-1.5 py-0.5 rounded-full border border-[#a7f3d0] bg-[#d1fae5] text-[#047857] tracking-wider shrink-0">
                  PROXY
                </span>
              </div>

              <div className="my-4 min-[520px]:my-3.5 lg:my-4">
                <code className="no-box font-mono text-[11px] min-[520px]:text-[10px] md:text-[10.5px] lg:text-xs text-[#047857] block select-all break-words leading-relaxed !bg-transparent !border-0 !p-0 !shadow-none !rounded-none">
                  tailscale serve status; tailscale status --peers=false
                </code>
              </div>
            </div>

            <button
              type="button"
              onClick={() => copyToClipboard('tailscale serve status; tailscale status --peers=false', 'verify-tailscale')}
              className="w-full py-2.5 min-[520px]:py-2 lg:py-2.5 px-3 min-[520px]:px-2 lg:px-3 rounded-xl border border-[#a7f3d0] bg-[#ecfdf5] hover:bg-[#d1fae5] text-[#047857] text-xs min-[520px]:text-[11px] lg:text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-[0.99] whitespace-nowrap"
              title="Copy Tailscale serve and daemon status"
            >
              {copiedId === 'verify-tailscale' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="text-emerald-700">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#047857] shrink-0" />
                  <span>Copy serve status</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Disaster Recovery & Troubleshooting Playbook */}
      <section className="p-4 min-[520px]:p-6 md:p-7 bg-[#fcf8f3] rounded-2xl border border-[#dfcebd] space-y-4 min-[520px]:space-y-5 shadow-xs">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 min-[520px]:gap-4">
          <div>
            <h2 className="text-sm min-[520px]:text-base md:text-lg font-bold text-[#2d1c10] flex items-center gap-2">
              {selectedScenario === 'troubleshooting' ? (
                <HelpCircle className="w-4 h-4 text-amber-700 shrink-0" />
              ) : (
                <RefreshCw className="w-4 h-4 text-amber-700 shrink-0" />
              )}
              <span>
                {selectedScenario === 'troubleshooting' 
                  ? 'Troubleshooting & Reference' 
                  : 'Disaster Recovery Playbook'}
              </span>
            </h2>
            <p className="text-xs text-[#7d5b3f] mt-0.5">
              {selectedScenario === 'troubleshooting'
                ? 'Solutions to common configuration and connection edge cases:'
                : 'Select a failure scenario to view step-by-step restoration procedures:'}
            </p>
          </div>

          {/* Liquid-Glass Sliding Capsule Scenario Tab Bar */}
          <div className="relative w-full xl:flex-1 xl:max-w-[740px] rounded-[18px] min-[520px]:rounded-full p-0 liquid-glass-lens-surface bg-gradient-to-b from-[#fffaf4]/75 via-[#fcf8f3]/55 to-[#f5ece1]/68 border border-white/95 ring-1 ring-[#dfcebd]/75 shadow-[0_10px_28px_rgba(45,28,16,0.09),0_2px_8px_rgba(45,28,16,0.05),inset_0_1.5px_2px_rgba(255,255,255,0.96),inset_0_-1.5px_2px_rgba(180,83,9,0.06)] transition-all duration-300">
            {/* Layer 1: Optical Specular Highlights */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[18px] min-[520px]:rounded-full overflow-hidden"
            >
              <span className="block absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent" />
              <span className="block absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent" />
            </div>

            {/* Layer 2: Interactive Lens Buttons & Sliding Liquid-Glass Active Capsule (Tap, Drag & Swipe) */}
            <div
              ref={tabTrackRef}
              onPointerDown={handleTabTrackPointerDown}
              onPointerMove={handleTabTrackPointerMove}
              onPointerUp={handleTabTrackPointerEnd}
              onPointerCancel={handleTabTrackPointerEnd}
              className={`relative grid grid-cols-[repeat(2,minmax(0,1fr))] auto-rows-fr min-[520px]:grid-cols-[repeat(4,minmax(0,1fr))] items-stretch rounded-[18px] min-[520px]:rounded-full overflow-hidden touch-pan-y select-none ${
                isDragging ? 'cursor-grabbing' : ''
              }`}
            >
              {/* Dynamic Sliding Liquid-Glass Active Lens Capsule */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute top-0 left-0 w-1/2 h-1/2 min-[520px]:w-1/4 min-[520px]:h-full p-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${SCENARIO_CAPSULE_POSITIONS[visualScenarioIndex]}`}
              >
                <div
                  className={`relative w-full h-full rounded-[18px] min-[520px]:rounded-full liquid-glass-capsule-lens overflow-hidden transition-transform duration-200 ${
                    isDragging || isMorphing || pressedIndex === visualScenarioIndex ? 'scale-[1.035]' : 'scale-100'
                  } bg-gradient-to-b from-white/95 via-amber-100/42 to-white/75 border border-amber-400/55 shadow-[0_6px_18px_rgba(180,83,9,0.16),inset_0_1.5px_2px_rgba(255,255,255,1),inset_0_-1.5px_2px_rgba(180,83,9,0.12)]`}
                >
                  {/* Top Fresnel Convex Arc */}
                  <span className="pointer-events-none absolute inset-x-2 top-0.5 h-1/2 rounded-full bg-gradient-to-b from-white/90 to-transparent" />
                  {/* Internal Touch Illumination Core */}
                  <span
                    className={`pointer-events-none absolute inset-0 rounded-[18px] min-[520px]:rounded-full transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.95)_0%,rgba(254,243,199,0.45)_45%,transparent_75%)] ${
                      isDragging || pressedIndex === visualScenarioIndex ? 'opacity-95' : 'opacity-30'
                    }`}
                  />
                </div>
              </div>

              {SCENARIO_TABS.map((tab, idx) => {
                const isSelected = selectedScenario === tab.id;
                const isVisuallyActive = visualScenarioIndex === idx;
                const isPressed = pressedIndex === idx;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if (didDragRef.current) return;
                      setPressedIndex(null);
                      handleScenarioChange(tab.id);
                    }}
                    aria-pressed={isSelected}
                    className={`relative z-10 w-full h-full min-w-0 overflow-hidden group flex items-center justify-center text-center px-2.5 sm:px-3 xl:px-3.5 py-2.5 min-[520px]:py-2 rounded-[18px] min-[520px]:rounded-full bg-transparent border border-transparent shadow-none text-[11px] sm:text-xs leading-tight focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 select-none [-webkit-tap-highlight-color:transparent] transition-all duration-200 ${
                      isDragging ? 'cursor-grabbing' : 'cursor-pointer'
                    } ${isPressed && !isDragging ? 'scale-[0.95]' : 'scale-100'}`}
                  >
                    {/* Touch Finger-Glow Bloom for Inactive Tabs */}
                    {!isVisuallyActive && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 rounded-[18px] min-[520px]:rounded-full transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.85)_0%,rgba(254,243,199,0.35)_50%,transparent_75%)] ${
                          isPressed ? 'opacity-90' : 'opacity-0 [@media(hover:hover)]:group-hover:opacity-45'
                        }`}
                      />
                    )}
                    <span
                      className={`relative z-10 transition-colors 2xl:whitespace-nowrap ${
                        isVisuallyActive ? 'font-bold text-[#2d1c10]' : 'font-semibold text-[#6b4c35] group-hover:text-[#2d1c10]'
                      }`}
                    >
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dynamic Content Area: Either Troubleshooting Accordion or Recovery Steps */}
        {selectedScenario === 'troubleshooting' ? (
          <div className="space-y-3">
            {faqs.map((faq) => {
              const isOpen = expandedFaq === faq.id;
              return (
                <div 
                  key={faq.id}
                  className="bg-white rounded-2xl border border-[#dfcebd] shadow-2xs overflow-hidden transition-all hover:border-amber-300"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFaq(isOpen ? null : faq.id)}
                    className="w-full py-4 px-5 sm:px-6 flex items-center justify-between text-left transition-colors cursor-pointer select-none"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm font-bold text-[#2d1c10] pr-4">
                      {faq.question}
                    </span>
                    <ChevronDown 
                      className={`w-4 h-4 text-[#8c6b51] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-amber-800' : ''
                      }`} 
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 space-y-3 border-t border-[#ebdcc9] pt-3.5 text-xs">
                      <p className="text-[#6b4c35] leading-relaxed">{faq.answer}</p>
                      
                      {faq.command && (
                        <div className="relative group mt-2">
                          <pre className="p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono text-[11px] text-cyan-300 overflow-x-auto">
                            {faq.command}
                          </pre>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(faq.command, faq.id)}
                            className="absolute top-2 right-2 p-1.5 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 rounded transition-colors cursor-pointer"
                            title="Copy command"
                          >
                            {copiedId === faq.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 text-slate-400" />
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : activeScenarioData ? (
          /* Selected Disaster Scenario Walkthrough */
          <div className="space-y-4">
            <div className="p-5 sm:p-6 bg-white rounded-2xl border border-[#dfcebd] space-y-1.5 shadow-2xs">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-base font-bold text-[#2d1c10]">{activeScenarioData.title}</h3>
                <span className="text-[11px] font-mono text-amber-900 px-2.5 py-0.5 bg-amber-50/70 rounded-full border border-amber-400 font-medium">
                  {activeScenarioData.severity}
                </span>
              </div>
              <p className="text-xs text-[#6b4c35] leading-relaxed">
                {activeScenarioData.description}
              </p>
            </div>

            {/* Steps List */}
            <div className="space-y-3">
              {activeScenarioData.restorationSteps.map((s, idx) => {
                const isExpanded = expandedStep === idx;
                return (
                  <div 
                    key={idx} 
                    className="bg-white rounded-2xl border border-[#dfcebd] shadow-2xs overflow-hidden transition-all hover:border-amber-300"
                  >
                    <button
                      type="button"
                      onClick={() => toggleStep(idx)}
                      className="w-full py-4 px-5 sm:px-6 flex items-center justify-between text-left transition-colors cursor-pointer select-none"
                      aria-expanded={isExpanded}
                      title={isExpanded ? 'Hide step details' : 'Show step details'}
                    >
                      <div className="flex items-center min-w-0 pr-4">
                        <h4 className="text-sm font-bold text-[#2d1c10] truncate">
                          {s.step}
                        </h4>
                      </div>

                      <div className="flex items-center shrink-0">
                        <ChevronDown 
                          className={`w-4 h-4 text-[#8c6b51] transition-transform duration-200 ${
                            isExpanded ? 'rotate-180 text-amber-800' : ''
                          }`} 
                        />
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-5 sm:px-6 pb-5 space-y-3 border-t border-[#ebdcc9] pt-3.5">
                        <p className="text-xs text-[#6b4c35] leading-relaxed">{s.detail}</p>

                        {s.command && (
                          <div className="relative group mt-2">
                            <pre className="p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono text-xs text-cyan-300 overflow-x-auto">
                              {s.command}
                            </pre>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                copyToClipboard(s.command, `recov-step-${idx}`);
                              }}
                              className="absolute top-2 right-2 p-1.5 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 rounded transition-colors cursor-pointer"
                              title="Copy command"
                            >
                              {copiedId === `recov-step-${idx}` ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 text-slate-400" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
};
