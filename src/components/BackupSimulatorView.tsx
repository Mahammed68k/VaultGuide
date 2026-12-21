import React, { useState, useEffect, useRef } from 'react';
import { 
  RefreshCw, 
  Copy, 
  Check, 
  Flame,
  FileX,
  AlertTriangle,
  ChevronDown,
  HelpCircle,
  Terminal
} from 'lucide-react';

export type BackupScenarioTab = 'troubleshooting' | 'ssdFail' | 'accidental' | 'ransomware';

interface BackupSimulatorViewProps {
  activeScenario?: BackupScenarioTab;
  onScenarioChange?: (scenario: BackupScenarioTab) => void;
}

const SCENARIO_TABS: {
  id: BackupScenarioTab;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'troubleshooting', label: 'Troubleshooting & Reference', mobileLabel: 'Help', icon: HelpCircle },
  { id: 'ssdFail', label: 'Laptop Drive Failure', mobileLabel: 'Drive Loss', icon: Flame },
  { id: 'accidental', label: 'Accidental Deletion', mobileLabel: 'Deleted', icon: FileX },
  { id: 'ransomware', label: 'Ransomware Attack', mobileLabel: 'Ransom', icon: AlertTriangle }
];

const SCENARIO_CAPSULE_POSITIONS = [
  'translate-x-0',
  'translate-x-full',
  'translate-x-[200%]',
  'translate-x-[300%]'
] as const;

const SERVICE_HEALTH_CHECKS = [
  {
    id: 'verify-port22',
    step: '1',
    name: 'FileZilla SFTP',
    port: 'Port 22',
    badge: 'TCP',
    summary: 'Confirms SFTP listener is active',
    command: 'Get-NetTCPConnection -LocalPort 22 -State Listen -ErrorAction SilentlyContinue',
    expected: 'State = Listen on :22',
    numClass: 'bg-[#fef3c7] text-[#b45309]',
    badgeClass: 'bg-[#fef3c7]/80 text-[#b45309]'
  },
  {
    id: 'verify-docker',
    step: '2',
    name: 'Nextcloud Master',
    port: 'Port 8080',
    badge: 'CONTAINER',
    summary: 'Lists running containers & ports',
    command: 'docker ps --filter "name=nextcloud" --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"',
    expected: 'Status = Up (healthy)',
    numClass: 'bg-[#cffafe] text-[#0e7490]',
    badgeClass: 'bg-[#cffafe]/80 text-[#0e7490]'
  },
  {
    id: 'verify-tailscale',
    step: '3',
    name: 'Tailscale Serve',
    port: 'Port 443',
    badge: 'PROXY',
    summary: 'Verifies HTTPS proxy & node state',
    command: 'tailscale serve status; tailscale status --peers=false',
    expected: 'Active proxy → :11000',
    numClass: 'bg-[#d1fae5] text-[#047857]',
    badgeClass: 'bg-[#d1fae5]/80 text-[#047857]'
  }
] as const;

const ALL_HEALTH_CHECKS_SCRIPT = [
  '# VaultGuide Service Health & Readiness Checks (Read-Only)',
  'Write-Host "`n[1/3] FileZilla SFTP (Port 22)" -ForegroundColor Yellow',
  'Get-NetTCPConnection -LocalPort 22 -State Listen -ErrorAction SilentlyContinue',
  '',
  'Write-Host "`n[2/3] Nextcloud Master (Port 8080)" -ForegroundColor Cyan',
  'docker ps --filter "name=nextcloud" --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"',
  '',
  'Write-Host "`n[3/3] Tailscale Serve (Port 443)" -ForegroundColor Green',
  'tailscale serve status; tailscale status --peers=false'
].join('\n');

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

  const getScenarioIndexFromPointer = (clientX: number, _clientY: number): number => {
    const track = tabTrackRef.current;
    if (!track) return activeScenarioIndex;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return activeScenarioIndex;

    const relX = Math.min(0.9999, Math.max(0, (clientX - rect.left) / rect.width));
    return Math.min(SCENARIO_TABS.length - 1, Math.max(0, Math.floor(relX * SCENARIO_TABS.length)));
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
      <section className="w-full space-y-2 text-center lg:text-left">
        <h1 className="w-full text-2xl sm:text-3xl font-bold tracking-tight text-[#2d1c10]">
          3-2-1 Automated Backup Strategy &amp; Recovery Playbook
        </h1>

        <p className="w-full max-w-none text-sm text-[#6b4c35] leading-relaxed text-justify">
          Hosting on local hardware carries physical risks (drive wear, hardware failure). By combining Nextcloud AIO&apos;s transactional BorgBackup engine with automated Rclone cloud object sync, you ensure complete resilience against data loss.
        </p>
      </section>

      {/* Service Health & Readiness Checks (SFTP Controls Pattern — Single Unified Box) */}
      <section className="bg-[#fcf8f3] rounded-2xl border border-[#dfcebd] shadow-xs overflow-hidden">
        <div className="px-4 py-4 min-[520px]:px-6 min-[520px]:py-5 md:px-7 md:py-6 flex flex-col min-[520px]:flex-row min-[520px]:items-center justify-between gap-3">
          <div className="flex items-start min-[520px]:items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-100/90 text-amber-800 flex items-center justify-center shrink-0">
              <Terminal className="w-[18px] h-[18px]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm min-[520px]:text-base md:text-lg font-bold text-[#2d1c10] tracking-tight leading-snug">
                Service Health &amp; Readiness Checks
              </h2>
              <p className="text-xs sm:text-[13px] text-[#7d5b3f] mt-0.5 leading-relaxed">
                Run these read-only <strong>PowerShell</strong> checks together to confirm SFTP, Nextcloud, and Tailscale are active before restoring.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#efe4d6]/75 text-[#6b4c35] text-[11px] font-semibold whitespace-nowrap shrink-0 self-start min-[520px]:self-center">
            <Terminal className="w-3 h-3 text-[#92400e] shrink-0" />
            <span>Read-only · PowerShell</span>
          </span>
        </div>

        <div className="bg-white p-4 min-[520px]:p-5 md:p-6">
          <div className="flex flex-col min-[520px]:flex-row min-[520px]:items-center gap-3 min-[520px]:gap-4">
            {/* Left: 3 compact stacked health check rows */}
            <div className="w-full min-[520px]:flex-1 space-y-2.5 min-w-0">
              {SERVICE_HEALTH_CHECKS.map((check) => (
                <div
                  key={check.id}
                  className="w-full text-left flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-[#f8f3ec]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-full font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${check.numClass}`}
                    >
                      {check.step}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs sm:text-[13px] font-bold text-[#2d1c10] truncate leading-snug">
                          {check.name}
                        </span>
                        <span className="font-mono text-[10.5px] text-[#8c6b51] shrink-0">
                          {check.port}
                        </span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-[#6b4c35] truncate mt-0.5 leading-snug">
                        <span>{check.summary}</span>
                        <span className="hidden md:inline text-[#9a785c]"> · Healthy: </span>
                        <span className="hidden md:inline font-mono text-[#7d5f47]">{check.expected}</span>
                      </p>
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center shrink-0">
                    <span className={`inline-flex text-[9.5px] font-bold px-2 py-0.5 rounded-full tracking-wider ${check.badgeClass}`}>
                      {check.badge}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Middle: Curly brace connecting all 3 checks to the single Copy button */}
            <div className="hidden min-[520px]:flex items-center justify-center shrink-0 self-stretch text-[#cbb69d] select-none py-2">
              <svg className="w-4 h-full min-h-[128px] max-h-[180px]" viewBox="0 0 14 84" preserveAspectRatio="none" fill="none">
                <path
                  d="M 2 4 C 6 4, 7 20, 7 38 C 7 41, 12 42, 12 42 C 12 42, 7 43, 7 46 C 7 64, 6 80, 2 80"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>

            {/* Right: Single vertically centered Copy-All action */}
            <div className="w-full min-[520px]:w-auto shrink-0 flex items-center justify-center">
              <button
                type="button"
                onClick={() => copyToClipboard(ALL_HEALTH_CHECKS_SCRIPT, 'verify-all')}
                className={`w-full min-[520px]:w-auto inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer active:scale-[0.98] whitespace-nowrap shadow-2xs ${
                  copiedId === 'verify-all'
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#3a2415] hover:bg-[#4e311d] text-[#fcf8f3]'
                }`}
                title="Copy all 3 read-only PowerShell health checks into PowerShell"
              >
                {copiedId === 'verify-all' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-200 shrink-0" />
                    <span>All 3 copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-amber-200 shrink-0" />
                    <span>Health check code</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Disaster Recovery & Troubleshooting Playbook */}
      <section className="space-y-3.5">
        <div className="px-4 py-4 min-[520px]:px-6 min-[520px]:py-5 md:px-7 md:py-6 bg-[#fcf8f3] rounded-2xl border border-[#dfcebd] shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-3 min-[520px]:gap-4">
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

          {/* Softly Matched Sliding Cream Scenario Tab Bar */}
          <div className="relative w-full xl:flex-1 xl:max-w-[740px] rounded-full p-0 bg-[#efe4d6]/65 border border-[#dfd0bc]/90 shadow-[inset_0_1px_2px_rgba(45,28,16,0.05)] transition-colors duration-300">
            {/* Interactive Buttons & Sliding Active Capsule (Tap, Drag & Swipe) */}
            <div
              ref={tabTrackRef}
              onPointerDown={handleTabTrackPointerDown}
              onPointerMove={handleTabTrackPointerMove}
              onPointerUp={handleTabTrackPointerEnd}
              onPointerCancel={handleTabTrackPointerEnd}
              className={`relative grid grid-cols-[repeat(4,minmax(0,1fr))] auto-rows-fr items-stretch rounded-full overflow-hidden touch-pan-y select-none ${
                isDragging ? 'cursor-grabbing' : ''
              }`}
            >
              {/* Softly Matched Sliding Cream Active Capsule */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-0 left-0 w-1/4 p-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${SCENARIO_CAPSULE_POSITIONS[visualScenarioIndex]}`}
              >
                <div
                  className={`relative w-full h-full rounded-full transition-transform duration-200 ${
                    isDragging || isMorphing || pressedIndex === visualScenarioIndex ? 'scale-[0.985]' : 'scale-100'
                  } bg-[#fcf8f3]/95 border border-[#d8c4ad]/90 shadow-[0_1px_4px_rgba(45,28,16,0.08)]`}
                />
              </div>

              {SCENARIO_TABS.map((tab, idx) => {
                const isSelected = selectedScenario === tab.id;
                const isVisuallyActive = visualScenarioIndex === idx;
                const isPressed = pressedIndex === idx;
                const TabIcon = tab.icon;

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
                    aria-label={tab.label}
                    className={`relative z-10 w-full h-full min-w-0 overflow-hidden group flex flex-col min-[520px]:flex-row items-center justify-center text-center py-2 px-1 sm:px-3 xl:px-3.5 rounded-full bg-transparent border border-transparent shadow-none text-[11px] sm:text-xs leading-tight focus:outline-none select-none [-webkit-tap-highlight-color:transparent] transition-all duration-200 ${
                      isDragging ? 'cursor-grabbing' : 'cursor-pointer'
                    } ${isPressed && !isDragging ? 'scale-[0.97]' : 'scale-100'}`}
                  >
                    {/* Subtle Press Tint for Inactive Tabs */}
                    {!isVisuallyActive && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 rounded-full transition-opacity duration-200 bg-[#fcf8f3]/45 ${
                          isPressed ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    )}

                    {/* Bare Icon strictly on mobile (<520px) */}
                    <span
                      className={`relative z-10 min-[520px]:hidden flex items-center justify-center shrink-0 transition-colors duration-200 ${
                        isVisuallyActive
                          ? 'text-[#92400e]'
                          : 'text-[#7d5f47] group-hover:text-[#2d1c10]'
                      }`}
                    >
                      <TabIcon className="w-[18px] h-[18px]" />
                    </span>

                    {/* Compact 1-2 word label strictly on mobile (<520px) */}
                    <span
                      className={`relative z-10 min-[520px]:hidden text-[10px] min-[390px]:text-[11px] leading-tight mt-0.5 max-w-full truncate transition-colors ${
                        isVisuallyActive
                          ? 'font-semibold text-[#2d1c10]'
                          : 'font-medium text-[#7d5f47] group-hover:text-[#2d1c10]'
                      }`}
                    >
                      {tab.mobileLabel}
                    </span>

                    {/* Full label on tablet (520px+) and desktop */}
                    <span
                      className={`relative z-10 hidden min-[520px]:inline transition-colors 2xl:whitespace-nowrap ${
                        isVisuallyActive ? 'font-semibold text-[#2d1c10]' : 'font-medium text-[#7d5f47] group-hover:text-[#2d1c10]'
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
          <div className="space-y-2.5">
            {faqs.map((faq) => {
              const isOpen = expandedFaq === faq.id;
              return (
                <div
                  key={faq.id}
                  className="bg-white rounded-2xl border border-[#dfcebd] overflow-hidden shadow-2xs transition-colors hover:border-amber-300"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFaq(isOpen ? null : faq.id)}
                    className={`w-full py-4 px-4 min-[520px]:px-6 md:px-7 flex items-center justify-between text-left transition-colors cursor-pointer select-none hover:bg-[#fcf8f3]/70 ${
                      isOpen ? 'rounded-t-2xl' : 'rounded-2xl'
                    }`}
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
                    <div className="px-4 min-[520px]:px-6 md:px-7 pb-5 space-y-3 border-t border-[#ebdcc9]/80 pt-3.5 text-xs bg-[#fffcf8] rounded-b-2xl">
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
          <div className="space-y-2.5">
            <div className="p-4 min-[520px]:px-6 min-[520px]:py-5 md:px-7 bg-white rounded-2xl border border-[#dfcebd] space-y-1.5 shadow-2xs">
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
            <div className="space-y-2.5">
              {activeScenarioData.restorationSteps.map((s, idx) => {
                const isExpanded = expandedStep === idx;
                return (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl border border-[#dfcebd] overflow-hidden shadow-2xs transition-colors hover:border-amber-300"
                  >
                    <button
                      type="button"
                      onClick={() => toggleStep(idx)}
                      className={`w-full py-4 px-4 min-[520px]:px-6 md:px-7 flex items-center justify-between text-left transition-colors cursor-pointer select-none hover:bg-[#fcf8f3]/70 ${
                        isExpanded ? 'rounded-t-2xl' : 'rounded-2xl'
                      }`}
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
                      <div className="px-4 min-[520px]:px-6 md:px-7 pb-5 space-y-3 border-t border-[#ebdcc9]/80 pt-3.5 bg-[#fffcf8] rounded-b-2xl">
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
