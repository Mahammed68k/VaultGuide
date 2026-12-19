import React, { useState, useEffect, useRef } from 'react';
import { ActiveTab } from '../types';
import { 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  ShieldCheck, 
  Server, 
  Smartphone, 
  HardDrive, 
  Terminal, 
  Copy, 
  Check, 
  ExternalLink, 
  Container, 
  Key, 
  PowerOff,
  RotateCcw,
  RefreshCw,
  Activity,
  Trash2,
  Play,
  X
} from 'lucide-react';

interface GettingStartedOnboardingProps {
  onNavigate: (tab: ActiveTab) => void;
  onOpenRunbookExport?: () => void;
  initialEngine?: 'sftp' | 'nextcloud';
  activeStep?: number;
  onStepChange?: (step: number) => void;
}

export const GettingStartedOnboarding: React.FC<GettingStartedOnboardingProps> = ({
  onNavigate,
  onOpenRunbookExport,
  initialEngine = 'sftp',
  activeStep = 1,
  onStepChange
}) => {
  // Engine switcher: 'sftp' or 'nextcloud'
  const [engine, setEngine] = useState<'sftp' | 'nextcloud'>(initialEngine);

  useEffect(() => {
    if (initialEngine) {
      setEngine(initialEngine);
    }
  }, [initialEngine]);

  // Step tracker (Minute 1 to 5)
  const [activeMinute, setActiveMinute] = useState<number>(activeStep);
  const [completedMinutesSftp, setCompletedMinutesSftp] = useState<number[]>([]);
  const [completedMinutesNextcloud, setCompletedMinutesNextcloud] = useState<number[]>([]);

  useEffect(() => {
    setActiveMinute(activeStep);
  }, [activeStep]);

  const handleMinuteChange = (minute: number) => {
    setActiveMinute(minute);
    onStepChange?.(minute);
  };

  // Configuration fields
  const [tailscaleIp, setTailscaleIp] = useState<string>('100.116.48.9');
  const [storagePath, setStoragePath] = useState<string>('D:\\PersonalCloud');
  const [username, setUsername] = useState<string>('vaultuser');
  const [password, setPassword] = useState<string>('vaultpass123');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [controlProcessTab, setControlProcessTab] = useState<'shutdown' | 'retrieve' | 'restart' | 'status' | 'delete'>('shutdown');

  // Nextcloud specific states
  const [passphrase, setPassphrase] = useState<string>('aio-master-secret-vault-2026-safe-key');
  const [memoriesEnabled, setMemoriesEnabled] = useState<boolean>(true);
  const [borgBackupEnabled, setBorgBackupEnabled] = useState<boolean>(true);

  // Walkthrough video in-page player state
  const [isPlayingWalkthrough, setIsPlayingWalkthrough] = useState<boolean>(false);

  // Liquid-glass sliding capsule step tracker state (MobileBottomNav pattern)
  const stepTrackRef = useRef<HTMLDivElement | null>(null);
  const stepDragStartRef = useRef<{ x: number; y: number; index: number } | null>(null);
  const stepDidDragRef = useRef<boolean>(false);
  const [stepPressedIndex, setStepPressedIndex] = useState<number | null>(null);
  const [stepIsMorphing, setStepIsMorphing] = useState<boolean>(false);
  const [stepIsDragging, setStepIsDragging] = useState<boolean>(false);
  const [stepDragPreviewIndex, setStepDragPreviewIndex] = useState<number | null>(null);

  // Liquid-glass sliding capsule Controls tab bar state (matches Step Tracker / MobileBottomNav)
  const controlTrackRef = useRef<HTMLDivElement | null>(null);
  const controlDragStartRef = useRef<{ x: number; y: number; index: number } | null>(null);
  const controlDidDragRef = useRef<boolean>(false);
  const [controlPressedIndex, setControlPressedIndex] = useState<number | null>(null);
  const [controlIsMorphing, setControlIsMorphing] = useState<boolean>(false);
  const [controlIsDragging, setControlIsDragging] = useState<boolean>(false);
  const [controlDragPreviewIndex, setControlDragPreviewIndex] = useState<number | null>(null);

  const completedMinutes = engine === 'sftp' ? completedMinutesSftp : completedMinutesNextcloud;
  const setCompletedMinutes = engine === 'sftp' ? setCompletedMinutesSftp : setCompletedMinutesNextcloud;

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const markMinuteCompleted = (minute: number) => {
    if (!completedMinutes.includes(minute)) {
      setCompletedMinutes(prev => [...prev, minute]);
    }
  };

  // Switch engines & reset step index
  const handleEngineSwitch = (newEngine: 'sftp' | 'nextcloud') => {
    setEngine(newEngine);
    handleMinuteChange(1);
    setIsPlayingWalkthrough(false);
  };

  // SFTP Steps definition
  const sftpMinuteSteps = [
    {
      minute: 1,
      timeEst: '01:00',
      title: 'Install Tailscale & FileZilla Server',
      shortTitle: 'Install Software',
      subtitle: 'WireGuard encrypted mesh + lightweight native server daemon'
    },
    {
      minute: 2,
      timeEst: '02:00',
      title: 'Configure User & Storage Mount',
      shortTitle: 'User & Storage',
      subtitle: 'Listeners, User credentials, and storage folder mount'
    },
    {
      minute: 3,
      timeEst: '03:00',
      title: 'Firewall Port 22 & 24/7 Power Plan',
      shortTitle: 'Firewall & Power',
      subtitle: 'Allow TCP Port 22 and prevent laptop from sleeping on AC'
    },
    {
      minute: 4,
      timeEst: '04:00',
      title: 'Connect Mobile Phone (5G)',
      shortTitle: 'Mobile Client 5G',
      subtitle: 'CX File Explorer remote streaming & access'
    },
    {
      minute: 5,
      timeEst: '00:00',
      title: 'Controls',
      shortTitle: 'Controls',
      subtitle: 'Shutdown code, Retrieve code & Permanent delete code'
    }
  ];

  // Nextcloud Steps definition
  const nextcloudMinuteSteps = [
    {
      minute: 1,
      timeEst: '01:00',
      title: 'Verify Docker Desktop + WSL2 & Tailscale',
      shortTitle: 'WSL2 & Tailscale',
      subtitle: 'Virtualization prerequisites & encrypted WireGuard mesh'
    },
    {
      minute: 2,
      timeEst: '02:00',
      title: 'Deploy Nextcloud AIO Mastercontainer',
      shortTitle: 'Deploy Docker AIO',
      subtitle: 'Single docker command to launch all-in-one container manager'
    },
    {
      minute: 3,
      timeEst: '03:00',
      title: 'Master Passphrase & Mount D:\\PersonalCloud',
      shortTitle: 'Passphrase & Disk',
      subtitle: 'Save disaster recovery key and bind native hard drive partition'
    },
    {
      minute: 4,
      timeEst: '04:00',
      title: 'Tailscale Serve HTTPS & 24/7 Power Plan',
      shortTitle: 'HTTPS & Power',
      subtitle: 'Private TLS domain without certbot + prevent host sleeping'
    },
    {
      minute: 5,
      timeEst: '05:00',
      title: 'Connect Mobile App (5G)',
      shortTitle: 'Mobile App 5G',
      subtitle: 'Nextcloud Mobile App automated background photo backup'
    }
  ];

  const currentSteps = engine === 'sftp' ? sftpMinuteSteps : nextcloudMinuteSteps;
  const totalProgress = Math.round((completedMinutes.length / currentSteps.length) * 100);

  const STEP_CAPSULE_POSITIONS = [
    'w-1/2 h-1/3 translate-x-0 translate-y-0 min-[520px]:w-1/5 min-[520px]:h-full min-[520px]:translate-x-0 min-[520px]:translate-y-0',
    'w-1/2 h-1/3 translate-x-full translate-y-0 min-[520px]:w-1/5 min-[520px]:h-full min-[520px]:translate-x-full min-[520px]:translate-y-0',
    'w-1/2 h-1/3 translate-x-0 translate-y-full min-[520px]:w-1/5 min-[520px]:h-full min-[520px]:translate-x-[200%] min-[520px]:translate-y-0',
    'w-1/2 h-1/3 translate-x-full translate-y-full min-[520px]:w-1/5 min-[520px]:h-full min-[520px]:translate-x-[300%] min-[520px]:translate-y-0',
    'w-full h-1/3 translate-x-0 translate-y-[200%] min-[520px]:w-1/5 min-[520px]:h-full min-[520px]:translate-x-[400%] min-[520px]:translate-y-0'
  ] as const;

  const activeStepIndex = stepDragPreviewIndex !== null
    ? stepDragPreviewIndex
    : Math.max(0, Math.min(currentSteps.length - 1, activeMinute - 1));

  useEffect(() => {
    setStepIsMorphing(true);
    const timer = window.setTimeout(() => setStepIsMorphing(false), 260);
    return () => window.clearTimeout(timer);
  }, [activeStepIndex]);

  const controlTabs: Array<{
    id: 'shutdown' | 'retrieve' | 'restart' | 'status' | 'delete';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'shutdown', label: 'Shutdown code', icon: PowerOff },
    { id: 'retrieve', label: 'Retrieve code', icon: RotateCcw },
    { id: 'restart', label: 'Restart code', icon: RefreshCw },
    { id: 'status', label: 'Status code', icon: Activity },
    { id: 'delete', label: 'Permanent delete', icon: Trash2 }
  ];

  const rawControlIndex = Math.max(0, controlTabs.findIndex((tab) => tab.id === controlProcessTab));
  const activeControlIndex = controlDragPreviewIndex !== null ? controlDragPreviewIndex : rawControlIndex;

  useEffect(() => {
    setControlIsMorphing(true);
    const timer = window.setTimeout(() => setControlIsMorphing(false), 260);
    return () => window.clearTimeout(timer);
  }, [activeControlIndex]);

  const getControlIndexFromPointer = (clientX: number, clientY: number): number => {
    const track = controlTrackRef.current;
    if (!track) return activeControlIndex;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return activeControlIndex;
    const relX = Math.min(0.9999, Math.max(0, (clientX - rect.left) / rect.width));
    const relY = Math.min(0.9999, Math.max(0, (clientY - rect.top) / rect.height));
    const isSingleRow = typeof window !== 'undefined' && window.innerWidth >= 520;
    if (isSingleRow) {
      return Math.min(controlTabs.length - 1, Math.max(0, Math.floor(relX * controlTabs.length)));
    }
    const row = Math.min(2, Math.floor(relY * 3));
    if (row === 2) return 4;
    const col = Math.min(1, Math.floor(relX * 2));
    return row * 2 + col;
  };

  const handleControlTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const startIdx = getControlIndexFromPointer(e.clientX, e.clientY);
    controlDragStartRef.current = { x: e.clientX, y: e.clientY, index: startIdx };
    controlDidDragRef.current = false;
    setControlPressedIndex(startIdx);
  };

  const handleControlTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = controlDragStartRef.current;
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const distance = Math.hypot(dx, dy);

    if (!controlDidDragRef.current && e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
      controlDragStartRef.current = null;
      setControlPressedIndex(null);
      setControlDragPreviewIndex(null);
      return;
    }

    if (!controlDidDragRef.current && distance > 8) {
      controlDidDragRef.current = true;
      setControlIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    }

    if (controlDidDragRef.current) {
      const targetIdx = getControlIndexFromPointer(e.clientX, e.clientY);
      setControlPressedIndex(targetIdx);
      setControlDragPreviewIndex(targetIdx);
    }
  };

  const handleControlTrackPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = controlDragStartRef.current;
    if (start && controlDidDragRef.current) {
      const dx = e.clientX - start.x;
      let targetIdx = getControlIndexFromPointer(e.clientX, e.clientY);
      if (targetIdx === start.index && Math.abs(dx) >= 24) {
        const step = dx > 0 ? 1 : -1;
        targetIdx = (start.index + step + controlTabs.length) % controlTabs.length;
      }
      const nextTab = controlTabs[targetIdx]?.id;
      if (nextTab && nextTab !== controlProcessTab) {
        setControlProcessTab(nextTab);
      }
    }

    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    controlDragStartRef.current = null;
    setControlIsDragging(false);
    setControlPressedIndex(null);
    setControlDragPreviewIndex(null);
    window.setTimeout(() => {
      controlDidDragRef.current = false;
    }, 0);
  };

  const getStepIndexFromPointer = (clientX: number, clientY: number): number => {
    const track = stepTrackRef.current;
    if (!track) return activeStepIndex;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return activeStepIndex;
    const relX = Math.min(0.9999, Math.max(0, (clientX - rect.left) / rect.width));
    const relY = Math.min(0.9999, Math.max(0, (clientY - rect.top) / rect.height));
    const isSingleRow = typeof window !== 'undefined' && window.innerWidth >= 520;
    if (isSingleRow) {
      return Math.min(currentSteps.length - 1, Math.max(0, Math.floor(relX * currentSteps.length)));
    }
    const row = Math.min(2, Math.floor(relY * 3));
    if (row === 2) return 4;
    const col = Math.min(1, Math.floor(relX * 2));
    return row * 2 + col;
  };

  const handleStepTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const startIdx = getStepIndexFromPointer(e.clientX, e.clientY);
    stepDragStartRef.current = { x: e.clientX, y: e.clientY, index: startIdx };
    stepDidDragRef.current = false;
    setStepPressedIndex(startIdx);
  };

  const handleStepTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = stepDragStartRef.current;
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const distance = Math.hypot(dx, dy);

    if (!stepDidDragRef.current && e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
      stepDragStartRef.current = null;
      setStepPressedIndex(null);
      setStepDragPreviewIndex(null);
      return;
    }

    if (!stepDidDragRef.current && distance > 8) {
      stepDidDragRef.current = true;
      setStepIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    }

    if (stepDidDragRef.current) {
      const targetIdx = getStepIndexFromPointer(e.clientX, e.clientY);
      setStepPressedIndex(targetIdx);
      setStepDragPreviewIndex(targetIdx);
    }
  };

  const handleStepTrackPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = stepDragStartRef.current;
    if (start && stepDidDragRef.current) {
      const dx = e.clientX - start.x;
      let targetIdx = getStepIndexFromPointer(e.clientX, e.clientY);
      if (targetIdx === start.index && Math.abs(dx) >= 24) {
        const step = dx > 0 ? 1 : -1;
        targetIdx = (start.index + step + currentSteps.length) % currentSteps.length;
      }
      const nextMinute = currentSteps[targetIdx]?.minute;
      if (nextMinute && nextMinute !== activeMinute) {
        handleMinuteChange(nextMinute);
      }
    }

    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    stepDragStartRef.current = null;
    setStepIsDragging(false);
    setStepPressedIndex(null);
    setStepDragPreviewIndex(null);
    window.setTimeout(() => {
      stepDidDragRef.current = false;
    }, 0);
  };

  const renderStepTrackerNav = () => (
    <nav
      aria-label="Step Tracker"
      className="relative w-full mt-auto max-lg:mt-0 max-lg:order-3 rounded-[18px] min-[520px]:rounded-full p-0 liquid-glass-lens-surface bg-gradient-to-b from-[#fffaf4]/75 via-[#fcf8f3]/55 to-[#f5ece1]/68 border border-white/95 ring-1 ring-[#dfcebd]/75 shadow-[0_10px_28px_rgba(45,28,16,0.09),0_2px_8px_rgba(45,28,16,0.05),inset_0_1.5px_2px_rgba(255,255,255,0.96),inset_0_-1.5px_2px_rgba(180,83,9,0.06)] transition-all duration-300"
    >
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
        ref={stepTrackRef}
        onPointerDown={handleStepTrackPointerDown}
        onPointerMove={handleStepTrackPointerMove}
        onPointerUp={handleStepTrackPointerEnd}
        onPointerCancel={handleStepTrackPointerEnd}
        className={`relative rounded-[18px] min-[520px]:rounded-full overflow-hidden touch-pan-y select-none ${
          stepIsDragging ? 'cursor-grabbing' : ''
        }`}
      >
        {/* Dynamic Sliding Liquid-Glass Active Lens Capsule */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-0 p-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${STEP_CAPSULE_POSITIONS[activeStepIndex]}`}
        >
          <div
            className={`relative w-full h-full rounded-[18px] min-[520px]:rounded-full liquid-glass-capsule-lens overflow-hidden transition-transform duration-200 ${
              stepIsDragging || stepIsMorphing || stepPressedIndex === activeStepIndex ? 'scale-[1.035]' : 'scale-100'
            } bg-gradient-to-b from-white/95 via-amber-100/42 to-white/75 border border-amber-400/55 shadow-[0_6px_18px_rgba(180,83,9,0.16),inset_0_1.5px_2px_rgba(255,255,255,1),inset_0_-1.5px_2px_rgba(180,83,9,0.12)]`}
          >
            {/* Top Fresnel Convex Arc */}
            <span className="pointer-events-none absolute inset-x-2 top-0.5 h-1/2 rounded-full bg-gradient-to-b from-white/90 to-transparent" />
            {/* Internal Touch Illumination Core */}
            <span
              className={`pointer-events-none absolute inset-0 rounded-[18px] min-[520px]:rounded-full transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.95)_0%,rgba(254,243,199,0.45)_45%,transparent_75%)] ${
                stepIsDragging || stepPressedIndex === activeStepIndex ? 'opacity-95' : 'opacity-30'
              }`}
            />
          </div>
        </div>

        <ol className="relative z-10 grid grid-cols-2 min-[520px]:grid-cols-5 items-stretch">
          {currentSteps.map((s, idx) => {
            const isDone = completedMinutes.includes(s.minute);
            const isPressed = stepPressedIndex === idx;
            const isVisuallyActive = stepDragPreviewIndex !== null ? stepDragPreviewIndex === idx : activeMinute === s.minute;
            return (
              <li key={s.minute} className={s.minute === 5 ? 'col-span-2 min-[520px]:col-span-1 h-full' : 'h-full'}>
                <button
                  type="button"
                  onClick={() => {
                    if (stepDidDragRef.current) return;
                    setStepPressedIndex(null);
                    handleMinuteChange(s.minute);
                  }}
                  aria-current={activeMinute === s.minute ? 'step' : undefined}
                  className={`relative z-10 w-full h-full group flex items-center justify-center min-[520px]:justify-start gap-1.5 min-[520px]:max-lg:gap-1 px-2.5 min-[520px]:max-md:px-1.5 md:max-lg:px-2.5 py-2.5 min-[520px]:py-2 rounded-[18px] min-[520px]:rounded-full bg-transparent border border-transparent shadow-none text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 select-none [-webkit-tap-highlight-color:transparent] transition-all duration-200 ${
                    stepIsDragging ? 'cursor-grabbing' : 'cursor-pointer'
                  } ${isPressed && !stepIsDragging ? 'scale-[0.95]' : 'scale-100'}`}
                  title={`Minute ${s.minute}: ${s.title}`}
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

                  <span className={`relative z-10 w-4 h-4 min-[520px]:max-md:w-3.5 min-[520px]:max-md:h-3.5 rounded-full flex items-center justify-center text-[10px] min-[520px]:max-md:text-[9px] font-mono shrink-0 transition-all duration-200 ${
                    isDone
                      ? 'bg-emerald-500/20 text-emerald-700 border border-emerald-500/40'
                      : isVisuallyActive
                        ? 'bg-amber-600 text-[#fffaf4] shadow-xs font-bold scale-105'
                        : 'bg-amber-100/85 text-amber-800 [@media(hover:hover)]:group-hover:bg-amber-200/80'
                  }`}>
                    {isDone ? <Check className="w-2.5 h-2.5" /> : s.minute}
                  </span>

                  <span className={`relative z-10 text-[11px] min-[520px]:max-md:text-[9.5px] min-[520px]:max-md:tracking-tight md:max-lg:text-[10.5px] truncate transition-colors ${
                    isVisuallyActive
                      ? 'font-bold text-[#2d1c10]'
                      : isDone
                        ? 'font-medium text-[#4a3220]'
                        : 'font-medium text-[#6b4c35] [@media(hover:hover)]:group-hover:text-[#2d1c10]'
                  }`}>
                    {s.shortTitle}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );

  // Script for SFTP Minute 4
  const sftpPowerShell = `# Run in PowerShell as Administrator:

# 1. Clean up existing firewall rule if previously created (prevents Error 183 'Cannot create a file when that file already exists')
Get-NetFirewallRule -Name "Allow_FileZilla_SFTP" -ErrorAction SilentlyContinue | Remove-NetFirewallRule -ErrorAction SilentlyContinue

# 2. Allow SFTP inbound traffic on Port 22
New-NetFirewallRule -Name "Allow_FileZilla_SFTP" \`
  -DisplayName "FileZilla SFTP Server (Port 22)" \`
  -Direction Inbound -Protocol TCP -LocalPort 22 -Action Allow

# 3. Configure 24/7 server power plan (Never sleep on AC, Lid Close = Do Nothing)
powercfg /change standby-timeout-ac 0
powercfg -setacvalueindex SCHEME_CURRENT 4f971e89-eebd-4455-a8de-9e59040e7347 5ca83367-6e45-459f-a27b-476b1d01c936 0
powercfg -setactive SCHEME_CURRENT

Write-Host "VaultGuide SFTP host firewall and power settings verified!" -ForegroundColor Green`;

  // Command for Nextcloud Minute 2
  const nextcloudDockerCmd = `docker run -d \`
  --sig-proxy=false \`
  --name nextcloud-aio-mastercontainer \`
  --restart always \`
  -p 80:80 \`
  -p 8080:8080 \`
  -p 8443:8443 \`
  -v nextcloud_aio_mastercontainer:/mnt/docker-aio-config \`
  -v /var/run/docker.sock:/var/run/docker.sock:ro \`
  nextcloud/all-in-one:latest`;

  // Script for Nextcloud Minute 4
  const nextcloudPowerShell = `# Run in PowerShell as Administrator:

# 1. Expose Nextcloud over private Tailscale HTTPS (Zero public cert hassle)
tailscale serve --bg https / http://localhost:11000

# 2. Allow incoming Tailscale traffic on AIO Admin (Port 8080)
New-NetFirewallRule -Name "Allow_Nextcloud_AIO" \`
  -DisplayName "Nextcloud AIO Admin Interface" \`
  -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow

# 3. Configure 24/7 server power plan (Never sleep on AC, Lid Close = Do Nothing)
powercfg /change standby-timeout-ac 0
powercfg -setacvalueindex SCHEME_CURRENT 4f971e89-eebd-4455-a8de-9e59040e7347 5ca83367-6e45-459f-a27b-476b1d01c936 0
powercfg -setactive SCHEME_CURRENT

Write-Host "Nextcloud AIO HTTPS serve & 24/7 host power plan activated!" -ForegroundColor Green`;

  // Process 1: Shutdown copy (Stop FileZilla, Disconnect Tailscale, Screen Time Normal 3 Min)
  const filezillaShutdownCmd = `Stop-Service -Name "filezilla-server" -Force -ErrorAction SilentlyContinue; taskkill /F /IM "FileZilla Server.exe" /T 2>$null`;
  const tailscaleShutdownCmd = `& "C:\\Program Files\\Tailscale\\tailscale.exe" down; taskkill /F /IM "tailscale-ipn.exe" /T 2>$null`;
  const screenTimeNormalCmd = `powercfg /change standby-timeout-ac 3; powercfg /change monitor-timeout-ac 3`;
  const shutdownCombinedCmd = `# 1. Stop FileZilla Server service
Stop-Service -Name "filezilla-server" -Force -ErrorAction SilentlyContinue

# 2. Disconnect Tailscale private mesh
& "C:\\Program Files\\Tailscale\\tailscale.exe" down

# 3. Restore Screen & Sleep Timeout to Normal Mode (3 Minutes)
powercfg /change standby-timeout-ac 3
powercfg /change monitor-timeout-ac 3

Write-Host "FileZilla stopped, Tailscale disconnected & Screen Timeout set to 3-minute normal mode!" -ForegroundColor Green`;

  // Process 2: Retrieve copy (Start FileZilla, Reconnect Tailscale, Host 24/7 Mode)
  const filezillaRetrieveCmd = `Start-Service -Name "filezilla-server" -ErrorAction SilentlyContinue; & "C:\\Program Files\\FileZilla Server\\filezilla-server.exe" 2>$null`;
  const tailscaleRetrieveCmd = `& "C:\\Program Files\\Tailscale\\tailscale.exe" up`;
  const screenTime247Cmd = `powercfg /change standby-timeout-ac 0; powercfg /change monitor-timeout-ac 0`;
  const retrieveCombinedCmd = `# 1. Start FileZilla Server service
Start-Service -Name "filezilla-server" -ErrorAction SilentlyContinue

# 2. Reconnect Tailscale private mesh
& "C:\\Program Files\\Tailscale\\tailscale.exe" up

# 3. Restore Host 24/7 Power Mode (Never Sleep on AC)
powercfg /change standby-timeout-ac 0
powercfg /change monitor-timeout-ac 0

Write-Host "FileZilla started, Tailscale reconnected & Host 24/7 mode retrieved!" -ForegroundColor Green`;

  // Process 3: Restart code (Restart FileZilla Server, Reset Tailscale Connection, Flush DNS Cache)
  const restartCombinedCmd = `# 1. Restart FileZilla Server
Restart-Service -Name "filezilla-server" -Force -ErrorAction SilentlyContinue

# 2. Reset Tailscale Connection
& "C:\\Program Files\\Tailscale\\tailscale.exe" down
& "C:\\Program Files\\Tailscale\\tailscale.exe" up --unattended

# 3. Flush DNS Cache
Clear-DnsClientCache
ipconfig /flushdns

Write-Host "FileZilla Server restarted, Tailscale connection reset & DNS cache flushed!" -ForegroundColor Yellow`;

  // Process 4: Status code (FileZilla Service Status, Tailscale Mesh Status & IP Check, Test TCP Port 22 SFTP Listener)
  const statusCombinedCmd = `# 1. FileZilla Service Status
Get-Service -Name "filezilla-server" -ErrorAction SilentlyContinue | Select-Object Name, Status, StartType

# 2. Tailscale Mesh Status & IP Check
& "C:\\Program Files\\Tailscale\\tailscale.exe" status
& "C:\\Program Files\\Tailscale\\tailscale.exe" ip -4

# 3. Test TCP Port 22 SFTP Listener
Test-NetConnection -ComputerName 127.0.0.1 -Port 22 -InformationLevel Detailed`;

  // Process 5: Permanent Delete All copy (Tailscale, FileZilla Server, Screen Time Normal 3 Min)
  const tailscalePermanentDeleteCmd = `& "C:\\Program Files\\Tailscale\\tailscale.exe" logout 2>$null; Stop-Service -Name "Tailscale" -Force -ErrorAction SilentlyContinue; taskkill /F /IM "tailscale*" /T 2>$null; winget uninstall --id Tailscale.Tailscale --silent -h 2>$null`;
  const filezillaPermanentDeleteCmd = `Stop-Service -Name "filezilla-server" -Force -ErrorAction SilentlyContinue; taskkill /F /IM "FileZilla Server*" /T 2>$null; if (Test-Path "C:\\Program Files\\FileZilla Server\\uninstall.exe") { Start-Process -Wait -FilePath "C:\\Program Files\\FileZilla Server\\uninstall.exe" -ArgumentList "/S" 2>$null }; winget uninstall --id TimKosse.FileZillaServer --silent 2>$null`;
  const permanentDeleteCombinedCmd = `# 1. Permanently Uninstall & Remove Tailscale
& "C:\\Program Files\\Tailscale\\tailscale.exe" logout 2>$null
Stop-Service -Name "Tailscale" -Force -ErrorAction SilentlyContinue
taskkill /F /IM "tailscale*" /T 2>$null
winget uninstall --id Tailscale.Tailscale --silent -h 2>$null

# 2. Permanently Uninstall & Remove FileZilla Server
Stop-Service -Name "filezilla-server" -Force -ErrorAction SilentlyContinue
taskkill /F /IM "FileZilla Server*" /T 2>$null
if (Test-Path "C:\\Program Files\\FileZilla Server\\uninstall.exe") { Start-Process -Wait -FilePath "C:\\Program Files\\FileZilla Server\\uninstall.exe" -ArgumentList "/S" 2>$null }
winget uninstall --id TimKosse.FileZillaServer --silent 2>$null

# 3. Restore Screen & Sleep Timeout to Normal Mode (3 Minutes)
powercfg /change standby-timeout-ac 3
powercfg /change monitor-timeout-ac 3

Write-Host "Tailscale uninstalled, FileZilla removed & Screen Timeout reset to 3-minute normal mode!" -ForegroundColor Red`;

  const renderControlsTab = (stepNum: number) => (
    <div>
      <div className="flex flex-row items-center justify-between gap-2 min-[520px]:gap-3 -mx-1.5 -mt-1.5 min-[520px]:-mx-3 min-[520px]:-mt-3 lg:-mx-5 lg:-mt-5 text-left">
        <div className="min-w-0">
          <h2 className="text-xl max-[519px]:text-[17px] max-[519px]:whitespace-nowrap font-bold text-white text-left">
            {stepNum}. Controls
          </h2>
        </div>
        <div className="flex items-center gap-1.5 max-[519px]:gap-1 px-3 py-1.5 max-[519px]:px-2 max-[519px]:py-1 rounded-lg bg-[#241a15] border border-amber-900/60 text-[11px] max-[519px]:text-[10px] font-semibold text-amber-300 shadow-2xs whitespace-nowrap shrink-0">
          <Terminal className="w-3.5 h-3.5 max-[519px]:w-3 max-[519px]:h-3 text-amber-400 shrink-0" />
          <span>Run in PowerShell(Admin)</span>
        </div>
      </div>

      {/* 5 Options Tabs - Liquid-Glass Sliding Capsule Bar (Step Tracker / MobileBottomNav Pattern) */}
      <div className="relative -mx-2 min-[520px]:-mx-4 lg:-mx-6 my-2.5 rounded-[18px] min-[520px]:rounded-full p-0 liquid-glass-lens-surface bg-gradient-to-b from-[#fffaf4]/75 via-[#fcf8f3]/55 to-[#f5ece1]/68 border border-white/95 ring-1 ring-[#dfcebd]/75 shadow-[0_10px_28px_rgba(45,28,16,0.09),0_2px_8px_rgba(45,28,16,0.05),inset_0_1.5px_2px_rgba(255,255,255,0.96),inset_0_-1.5px_2px_rgba(180,83,9,0.06)] transition-all duration-300">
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
          ref={controlTrackRef}
          onPointerDown={handleControlTrackPointerDown}
          onPointerMove={handleControlTrackPointerMove}
          onPointerUp={handleControlTrackPointerEnd}
          onPointerCancel={handleControlTrackPointerEnd}
          className={`relative rounded-[18px] min-[520px]:rounded-full overflow-hidden touch-pan-y select-none ${
            controlIsDragging ? 'cursor-grabbing' : ''
          }`}
        >
          {/* Dynamic Sliding Liquid-Glass Active Lens Capsule */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 left-0 p-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${STEP_CAPSULE_POSITIONS[activeControlIndex]}`}
          >
            <div
              className={`relative w-full h-full rounded-[18px] min-[520px]:rounded-full liquid-glass-capsule-lens overflow-hidden transition-transform duration-200 ${
                controlIsDragging || controlIsMorphing || controlPressedIndex === activeControlIndex ? 'scale-[1.035]' : 'scale-100'
              } bg-gradient-to-b from-white/95 via-amber-100/42 to-white/75 border border-amber-400/55 shadow-[0_6px_18px_rgba(180,83,9,0.16),inset_0_1.5px_2px_rgba(255,255,255,1),inset_0_-1.5px_2px_rgba(180,83,9,0.12)]`}
            >
              {/* Top Fresnel Convex Arc */}
              <span className="pointer-events-none absolute inset-x-2 top-0.5 h-1/2 rounded-full bg-gradient-to-b from-white/90 to-transparent" />
              {/* Internal Touch Illumination Core */}
              <span
                className={`pointer-events-none absolute inset-0 rounded-[18px] min-[520px]:rounded-full transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.95)_0%,rgba(254,243,199,0.45)_45%,transparent_75%)] ${
                  controlIsDragging || controlPressedIndex === activeControlIndex ? 'opacity-95' : 'opacity-30'
                }`}
              />
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-[repeat(2,minmax(0,1fr))] auto-rows-fr min-[520px]:grid-cols-[repeat(5,minmax(0,1fr))] items-stretch">
            {controlTabs.map((tab, idx) => {
              const Icon = tab.icon;
              const isPressed = controlPressedIndex === idx;
              const isVisuallyActive = controlDragPreviewIndex !== null ? controlDragPreviewIndex === idx : controlProcessTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    if (controlDidDragRef.current) return;
                    setControlPressedIndex(null);
                    setControlProcessTab(tab.id);
                  }}
                  aria-current={controlProcessTab === tab.id ? 'true' : undefined}
                  className={`relative z-10 w-full h-full min-w-0 overflow-hidden group flex flex-row min-[520px]:max-md:flex-col items-center justify-center gap-1.5 min-[520px]:max-md:gap-0.5 md:max-lg:gap-1 px-2 min-[520px]:max-md:px-1 md:max-lg:px-1.5 lg:px-2.5 py-2.5 min-[520px]:py-2 rounded-[18px] min-[520px]:rounded-full bg-transparent border border-transparent shadow-none focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 select-none [-webkit-tap-highlight-color:transparent] transition-all duration-200 ${
                    tab.id === 'delete' ? 'col-span-2 min-[520px]:col-span-1' : ''
                  } ${controlIsDragging ? 'cursor-grabbing' : 'cursor-pointer'} ${isPressed && !controlIsDragging ? 'scale-[0.95]' : 'scale-100'}`}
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

                  <Icon className={`relative z-10 w-3.5 h-3.5 shrink-0 transition-all duration-200 ${
                    isVisuallyActive
                      ? 'text-[#92400e] scale-105'
                      : 'text-[#6b4c35] [@media(hover:hover)]:group-hover:text-[#2d1c10]'
                  }`} />
                  <span className={`relative z-10 max-w-full truncate text-[11px] min-[520px]:max-md:text-[9.5px] min-[520px]:max-md:tracking-tight md:max-lg:text-[10.5px] md:max-lg:tracking-tight lg:text-xs leading-tight whitespace-nowrap transition-colors ${
                    isVisuallyActive
                      ? 'font-bold text-[#2d1c10]'
                      : 'font-medium text-[#6b4c35] [@media(hover:hover)]:group-hover:text-[#2d1c10]'
                  }`}>
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Option 1 Content: Shutdown code */}
      {controlProcessTab === 'shutdown' && (
        <div className="space-y-4 bg-slate-900/60 -mx-4 -mb-4 min-[520px]:-mx-6 min-[520px]:-mb-6 lg:-mx-8 lg:-mb-8 px-4 py-4 min-[520px]:px-6 min-[520px]:py-6 lg:px-8 lg:py-6 rounded-none border-t border-slate-800/80 shadow-none">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            <span>Shutdown</span>
          </div>

          <div className="flex flex-col min-[520px]:flex-row min-[520px]:items-center gap-3 min-[520px]:gap-4">
            {/* Left: 3 steps stacked */}
            <div className="w-full min-[520px]:flex-1 space-y-2 text-xs min-w-0">
              {/* 1. Stop FileZilla Server */}
              <div className="flex items-center gap-2.5 bg-slate-900/60 px-3 py-2.5 min-[520px]:py-2 rounded-lg border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] flex items-center justify-center shrink-0 font-bold border border-cyan-500/40">1</span>
                <span className="text-slate-200 font-medium min-[520px]:truncate leading-snug">Stop FileZilla Server</span>
              </div>

              {/* 2. Disconnect Tailscale */}
              <div className="flex items-center gap-2.5 bg-slate-900/60 px-3 py-2.5 min-[520px]:py-2 rounded-lg border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] flex items-center justify-center shrink-0 font-bold border border-cyan-500/40">2</span>
                <span className="text-slate-200 font-medium min-[520px]:truncate leading-snug">Disconnect Tailscale</span>
              </div>

              {/* 3. Screen Normal (3 Min) */}
              <div className="flex items-center gap-2.5 bg-slate-900/60 px-3 py-2.5 min-[520px]:py-2 rounded-lg border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] flex items-center justify-center shrink-0 font-bold border border-cyan-500/40">3</span>
                <span className="text-slate-200 font-medium min-[520px]:truncate leading-snug">Screen Normal (3 Min)</span>
              </div>
            </div>

            {/* Middle Bracket connecting all 3 steps to copy button */}
            <div className="hidden min-[520px]:flex items-center justify-center shrink-0 text-slate-500 select-none">
              <svg className="w-4 h-[96px] text-slate-500" viewBox="0 0 14 84" fill="none">
                <path d="M 2 4 C 6 4, 7 20, 7 38 C 7 41, 12 42, 12 42 C 12 42, 7 43, 7 46 C 7 64, 6 80, 2 80" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </div>

            {/* Right: Shutdown copy button vertically centered in the middle */}
            <div className="w-full min-[520px]:w-auto shrink-0 flex items-center justify-center">
              <button
                type="button"
                onClick={() => copyToClipboard(shutdownCombinedCmd, 'proc-shutdown-all')}
                className="w-full min-[520px]:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold bg-cyan-400 hover:bg-cyan-300 active:scale-95 text-slate-950 rounded-lg transition-all cursor-pointer shadow-xs whitespace-nowrap"
                title="Copy all 3 shutdown commands into PowerShell"
              >
                {copiedId === 'proc-shutdown-all' ? (
                  <>
                    <Check className="w-4 h-4 text-slate-950" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Shutdown code</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Option 2 Content: Retrieve code */}
      {controlProcessTab === 'retrieve' && (
        <div className="space-y-4 bg-slate-900/60 -mx-4 -mb-4 min-[520px]:-mx-6 min-[520px]:-mb-6 lg:-mx-8 lg:-mb-8 px-4 py-4 min-[520px]:px-6 min-[520px]:py-6 lg:px-8 lg:py-6 rounded-none border-t border-slate-800/80 shadow-none">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            <span>Retrieve</span>
          </div>

          <div className="flex flex-col min-[520px]:flex-row min-[520px]:items-center gap-3 min-[520px]:gap-4">
            {/* Left: 3 steps stacked */}
            <div className="w-full min-[520px]:flex-1 space-y-2 text-xs min-w-0">
              {/* 1. Start FileZilla Server */}
              <div className="flex items-center gap-2.5 bg-slate-900/60 px-3 py-2.5 min-[520px]:py-2 rounded-lg border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] flex items-center justify-center shrink-0 font-bold border border-cyan-500/40">1</span>
                <span className="text-slate-200 font-medium min-[520px]:truncate leading-snug">Start FileZilla Server</span>
              </div>

              {/* 2. Reconnect Tailscale */}
              <div className="flex items-center gap-2.5 bg-slate-900/60 px-3 py-2.5 min-[520px]:py-2 rounded-lg border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] flex items-center justify-center shrink-0 font-bold border border-cyan-500/40">2</span>
                <span className="text-slate-200 font-medium min-[520px]:truncate leading-snug">Reconnect Tailscale (tailscale up)</span>
              </div>

              {/* 3. Screen Time 24/7 Always-On */}
              <div className="flex items-center gap-2.5 bg-slate-900/60 px-3 py-2.5 min-[520px]:py-2 rounded-lg border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] flex items-center justify-center shrink-0 font-bold border border-cyan-500/40">3</span>
                <span className="text-slate-200 font-medium min-[520px]:truncate leading-snug">Host 24/7 Mode (Never Sleep)</span>
              </div>
            </div>

            {/* Middle Bracket connecting all 3 steps to copy button */}
            <div className="hidden min-[520px]:flex items-center justify-center shrink-0 text-slate-500 select-none">
              <svg className="w-4 h-[96px] text-slate-500" viewBox="0 0 14 84" fill="none">
                <path d="M 2 4 C 6 4, 7 20, 7 38 C 7 41, 12 42, 12 42 C 12 42, 7 43, 7 46 C 7 64, 6 80, 2 80" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </div>

            {/* Right: Retrieve copy button vertically centered in the middle */}
            <div className="w-full min-[520px]:w-auto shrink-0 flex items-center justify-center">
              <button
                type="button"
                onClick={() => copyToClipboard(retrieveCombinedCmd, 'proc-retrieve-all')}
                className="w-full min-[520px]:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold bg-cyan-400 hover:bg-cyan-300 active:scale-95 text-slate-950 rounded-lg transition-all cursor-pointer shadow-xs whitespace-nowrap"
                title="Copy all 3 retrieve commands into PowerShell"
              >
                {copiedId === 'proc-retrieve-all' ? (
                  <>
                    <Check className="w-4 h-4 text-slate-950" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Retrieve code</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Option: Restart code */}
      {controlProcessTab === 'restart' && (
        <div className="space-y-4 bg-slate-900/60 -mx-4 -mb-4 min-[520px]:-mx-6 min-[520px]:-mb-6 lg:-mx-8 lg:-mb-8 px-4 py-4 min-[520px]:px-6 min-[520px]:py-6 lg:px-8 lg:py-6 rounded-none border-t border-slate-800/80 shadow-none">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-200">
            <RefreshCw className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Restart</span>
          </div>

          <div className="flex flex-col min-[520px]:flex-row min-[520px]:items-center gap-3 min-[520px]:gap-4">
            {/* Left: 3 steps stacked */}
            <div className="w-full min-[520px]:flex-1 space-y-2 text-xs min-w-0">
              {/* 1. Restart FileZilla Server */}
              <div className="flex items-center gap-2.5 bg-slate-900/60 px-3 py-2.5 min-[520px]:py-2 rounded-lg border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] flex items-center justify-center shrink-0 font-bold border border-cyan-500/40">1</span>
                <span className="text-slate-200 font-medium min-[520px]:truncate leading-snug">Restart FileZilla Server</span>
              </div>

              {/* 2. Reset Tailscale Connection */}
              <div className="flex items-center gap-2.5 bg-slate-900/60 px-3 py-2.5 min-[520px]:py-2 rounded-lg border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] flex items-center justify-center shrink-0 font-bold border border-cyan-500/40">2</span>
                <span className="text-slate-200 font-medium min-[520px]:truncate leading-snug">Reset Tailscale Connection</span>
              </div>

              {/* 3. Flush DNS Cache */}
              <div className="flex items-center gap-2.5 bg-slate-900/60 px-3 py-2.5 min-[520px]:py-2 rounded-lg border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] flex items-center justify-center shrink-0 font-bold border border-cyan-500/40">3</span>
                <span className="text-slate-200 font-medium min-[520px]:truncate leading-snug">Flush DNS Cache</span>
              </div>
            </div>

            {/* Middle Bracket connecting all 3 steps to copy button */}
            <div className="hidden min-[520px]:flex items-center justify-center shrink-0 text-slate-500 select-none">
              <svg className="w-4 h-[96px] text-slate-500" viewBox="0 0 14 84" fill="none">
                <path d="M 2 4 C 6 4, 7 20, 7 38 C 7 41, 12 42, 12 42 C 12 42, 7 43, 7 46 C 7 64, 6 80, 2 80" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </div>

            {/* Right: Restart copy button vertically centered in the middle */}
            <div className="w-full min-[520px]:w-auto shrink-0 flex items-center justify-center">
              <button
                type="button"
                onClick={() => copyToClipboard(restartCombinedCmd, 'proc-restart-all')}
                className="w-full min-[520px]:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold bg-cyan-400 hover:bg-cyan-300 active:scale-95 text-slate-950 rounded-lg transition-all cursor-pointer shadow-xs whitespace-nowrap"
                title="Copy all 3 restart commands into PowerShell"
              >
                {copiedId === 'proc-restart-all' ? (
                  <>
                    <Check className="w-4 h-4 text-slate-950" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Restart code</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Option: Status code */}
      {controlProcessTab === 'status' && (
        <div className="space-y-4 bg-slate-900/60 -mx-4 -mb-4 min-[520px]:-mx-6 min-[520px]:-mb-6 lg:-mx-8 lg:-mb-8 px-4 py-4 min-[520px]:px-6 min-[520px]:py-6 lg:px-8 lg:py-6 rounded-none border-t border-slate-800/80 shadow-none">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-200">
            <Activity className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Status</span>
          </div>

          <div className="flex flex-col min-[520px]:flex-row min-[520px]:items-center gap-3 min-[520px]:gap-4">
            {/* Left: 3 steps stacked */}
            <div className="w-full min-[520px]:flex-1 space-y-2 text-xs min-w-0">
              {/* 1. FileZilla Service Status */}
              <div className="flex items-center gap-2.5 bg-slate-900/60 px-3 py-2.5 min-[520px]:py-2 rounded-lg border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] flex items-center justify-center shrink-0 font-bold border border-cyan-500/40">1</span>
                <span className="text-slate-200 font-medium min-[520px]:truncate leading-snug">FileZilla Service Status</span>
              </div>

              {/* 2. Tailscale Mesh Status & IP Check */}
              <div className="flex items-center gap-2.5 bg-slate-900/60 px-3 py-2.5 min-[520px]:py-2 rounded-lg border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] flex items-center justify-center shrink-0 font-bold border border-cyan-500/40">2</span>
                <span className="text-slate-200 font-medium min-[520px]:truncate leading-snug">Tailscale Mesh Status & IP Check</span>
              </div>

              {/* 3. Test TCP Port 22 SFTP Listener */}
              <div className="flex items-center gap-2.5 bg-slate-900/60 px-3 py-2.5 min-[520px]:py-2 rounded-lg border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] flex items-center justify-center shrink-0 font-bold border border-cyan-500/40">3</span>
                <span className="text-slate-200 font-medium min-[520px]:truncate leading-snug">Test TCP Port 22 SFTP Listener</span>
              </div>
            </div>

            {/* Middle Bracket connecting all 3 steps to copy button */}
            <div className="hidden min-[520px]:flex items-center justify-center shrink-0 text-slate-500 select-none">
              <svg className="w-4 h-[96px] text-slate-500" viewBox="0 0 14 84" fill="none">
                <path d="M 2 4 C 6 4, 7 20, 7 38 C 7 41, 12 42, 12 42 C 12 42, 7 43, 7 46 C 7 64, 6 80, 2 80" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </div>

            {/* Right: Status copy button vertically centered in the middle */}
            <div className="w-full min-[520px]:w-auto shrink-0 flex items-center justify-center">
              <button
                type="button"
                onClick={() => copyToClipboard(statusCombinedCmd, 'proc-status-all')}
                className="w-full min-[520px]:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold bg-cyan-400 hover:bg-cyan-300 active:scale-95 text-slate-950 rounded-lg transition-all cursor-pointer shadow-xs whitespace-nowrap"
                title="Copy all 3 status diagnostic commands into PowerShell"
              >
                {copiedId === 'proc-status-all' ? (
                  <>
                    <Check className="w-4 h-4 text-slate-950" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Status code</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Option 5 Content: Permanent Delete All code */}
      {controlProcessTab === 'delete' && (
        <div className="space-y-4 bg-slate-900/60 -mx-4 -mb-4 min-[520px]:-mx-6 min-[520px]:-mb-6 lg:-mx-8 lg:-mb-8 px-4 py-4 min-[520px]:px-6 min-[520px]:py-6 lg:px-8 lg:py-6 rounded-none border-t border-slate-800/80 shadow-none">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-200">
            <Trash2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Permanent Delete</span>
          </div>

          <div className="flex flex-col min-[520px]:flex-row min-[520px]:items-center gap-3 min-[520px]:gap-4">
            {/* Left: 3 steps stacked */}
            <div className="w-full min-[520px]:flex-1 space-y-2 text-xs min-w-0">
              {/* 1. Tailscale Delete */}
              <div className="flex items-center gap-2.5 bg-slate-900/60 px-3 py-2.5 min-[520px]:py-2 rounded-lg border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] flex items-center justify-center shrink-0 font-bold border border-cyan-500/40">1</span>
                <span className="text-slate-200 font-medium min-[520px]:truncate leading-snug">Delete Tailscale (Uninstall)</span>
              </div>

              {/* 2. FileZilla Server Delete */}
              <div className="flex items-center gap-2.5 bg-slate-900/60 px-3 py-2.5 min-[520px]:py-2 rounded-lg border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] flex items-center justify-center shrink-0 font-bold border border-cyan-500/40">2</span>
                <span className="text-slate-200 font-medium min-[520px]:truncate leading-snug">Delete FileZilla Server (Uninstall)</span>
              </div>

              {/* 3. Screen time normal mode to 3 minutes */}
              <div className="flex items-center gap-2.5 bg-slate-900/60 px-3 py-2.5 min-[520px]:py-2 rounded-lg border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] flex items-center justify-center shrink-0 font-bold border border-cyan-500/40">3</span>
                <span className="text-slate-200 font-medium min-[520px]:truncate leading-snug">Screen Normal (3 Min)</span>
              </div>
            </div>

            {/* Middle Bracket connecting all 3 steps to copy button */}
            <div className="hidden min-[520px]:flex items-center justify-center shrink-0 text-slate-500 select-none">
              <svg className="w-4 h-[96px] text-slate-500" viewBox="0 0 14 84" fill="none">
                <path d="M 2 4 C 6 4, 7 20, 7 38 C 7 41, 12 42, 12 42 C 12 42, 7 43, 7 46 C 7 64, 6 80, 2 80" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </div>

            {/* Right: perment delete all copy button vertically centered in the middle */}
            <div className="w-full min-[520px]:w-auto shrink-0 flex items-center justify-center">
              <button
                type="button"
                onClick={() => copyToClipboard(permanentDeleteCombinedCmd, 'proc-delete-all')}
                className="w-full min-[520px]:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold bg-cyan-400 hover:bg-cyan-300 active:scale-95 text-slate-950 rounded-lg transition-all cursor-pointer shadow-xs whitespace-nowrap"
                title="Copy all 3 permanent deletion commands into PowerShell"
              >
                {copiedId === 'proc-delete-all' ? (
                  <>
                    <Check className="w-4 h-4 text-slate-950" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>perment delete all code</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div 
      className="getting-started-guide-container space-y-8 w-full max-w-full"
      style={{ width: '100%', maxWidth: '100%' }}
    >
      {/* Top Banner */}
      <div className="space-y-4">
        {engine === 'sftp' ? (
          <div className="flex flex-col max-lg:gap-5 lg:flex-row lg:items-stretch justify-between gap-6">
            {/* Left Column on Desktop; unwraps via contents on Mobile & Tablet so Title/Badges (1st), Video (2nd), and Step Nav (3rd) stack cleanly */}
            <div className="flex-1 min-w-0 flex flex-col justify-between max-lg:contents">
              <div className="w-full text-left max-lg:text-center max-lg:order-1">
                <h1 className="w-full text-center lg:text-left font-bold tracking-tight text-[#2d1c10] text-[28px] min-[400px]:max-[519px]:text-[31px] leading-[1.15] max-[519px]:whitespace-normal min-[520px]:max-lg:text-[length:clamp(22px,4.5vw,42px)] min-[520px]:max-lg:tracking-[-0.03em] min-[520px]:max-lg:leading-tight min-[520px]:max-lg:whitespace-nowrap lg:text-3xl lg:leading-tight">
                  <span className="block w-full text-center lg:text-left">Direct SFTP Getting Started Guide</span>
                </h1>
                <p className="w-full max-w-none text-xs min-[520px]:max-lg:text-sm text-[#6b4c35] mt-2.5 leading-relaxed text-justify">
                  Fastest, lightest private cloud setup: Direct <strong>FileZilla Server</strong> + <strong>Tailscale WireGuard</strong>. Delivers maximum disk throughput, 4K streaming with ~15 MB RAM overhead, zero database indexing lag, and complete isolation on <code className="text-amber-800 font-semibold font-mono bg-amber-100/60 px-1 py-0.5 rounded">D:\PersonalCloud</code> with 0 open router ports.
                </p>

                {/* Best Points Feature Highlights (2-Column Full-Width on Mobile & Tablet, Line-by-Line on Desktop) */}
                <div className="grid grid-cols-2 lg:grid-cols-1 gap-x-4 max-lg:gap-x-5 min-[520px]:max-lg:gap-x-12 lg:gap-y-1 gap-y-1.5 pt-3 lg:pt-2.5 lg:pb-3 max-lg:w-fit max-lg:mx-auto lg:w-full text-left">
                  <span className="flex items-start gap-2 text-[11px] sm:text-xs font-medium text-[#4a2e1b] leading-snug">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-[5px]" />
                    <span>~15 MB RAM Footprint</span>
                  </span>
                  <span className="flex items-start gap-2 text-[11px] sm:text-xs font-medium text-[#4a2e1b] leading-snug">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-[5px]" />
                    <span>Direct Raw Disk Speed</span>
                  </span>
                  <span className="flex items-start gap-2 text-[11px] sm:text-xs font-medium text-[#4a2e1b] leading-snug">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-[5px]" />
                    <span>Zero Indexing Lag</span>
                  </span>
                  <span className="flex items-start gap-2 text-[11px] sm:text-xs font-medium text-emerald-800 leading-snug">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-[5px]" />
                    <span>Zero Open Router Ports</span>
                  </span>
                </div>
              </div>

              {/* 5-Step Navigation Bar - Bottom-Left on Desktop; 3rd (Below Video) on Mobile & Tablet */}
              {renderStepTrackerNav()}
            </div>

            {/* Right Column on Desktop; 2nd (Directly Below Description Block) on Mobile & Tablet */}
            <div className="max-lg:order-2 w-full lg:w-[420px] xl:w-[460px] lg:max-w-[560px] shrink-0 self-stretch lg:self-start">
              <div className="relative w-full rounded-2xl border border-amber-900/40 bg-[#1c120c] p-1.5 min-[480px]:max-lg:p-0 lg:p-2 shadow-md overflow-hidden transition-all hover:border-amber-500/60 hover:shadow-amber-950/40">
                {!isPlayingWalkthrough ? (
                  <button
                    type="button"
                    onClick={() => setIsPlayingWalkthrough(true)}
                    className="group relative aspect-video w-full rounded-xl min-[480px]:max-lg:rounded-2xl overflow-hidden bg-black flex flex-col items-center justify-center select-none cursor-pointer focus:outline-none"
                    aria-label="Play 5-Minute Direct SFTP Walkthrough Video"
                  >
                    {/* Background Preview Video (First Frame preview) */}
                    <video
                      src="/walkthrough.mp4#t=0.5"
                      preload="metadata"
                      muted
                      playsInline
                      className="absolute inset-0 w-full h-full object-cover opacity-65 group-hover:opacity-80 group-hover:scale-105 transition-all duration-500 pointer-events-none"
                    />

                    {/* Dark Scrim */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/50 pointer-events-none" />

                    {/* Amber Circular Play Button */}
                    <div className="relative z-10 w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-amber-500 group-hover:bg-amber-400 text-slate-950 flex items-center justify-center shadow-xl shadow-black/80 transition-all duration-300 group-hover:scale-110 active:scale-95">
                      <Play className="w-5 h-5 sm:w-5.5 sm:h-5.5 fill-current ml-0.5" />
                    </div>
                  </button>
                ) : (
                  <div className="relative aspect-video w-full rounded-xl min-[480px]:max-lg:rounded-2xl overflow-hidden bg-black shadow-inner flex items-center justify-center">
                    <video
                      src="/walkthrough.mp4"
                      controls
                      autoPlay
                      preload="metadata"
                      playsInline
                      className="w-full h-full object-contain block bg-black"
                    >
                      <source src="/walkthrough.mp4" type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                    <button
                      type="button"
                      onClick={() => setIsPlayingWalkthrough(false)}
                      className="absolute top-2.5 right-2.5 px-2 py-1 rounded-md bg-black/85 hover:bg-black text-amber-300 hover:text-white border border-amber-500/40 text-[11px] font-semibold flex items-center gap-1 z-20 cursor-pointer shadow-md backdrop-blur-xs transition-colors"
                      title="Close player and return to preview"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Close</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col max-lg:gap-5 lg:flex-row lg:items-stretch justify-between gap-6">
            {/* Left Column on Desktop; unwraps via contents on Mobile & Tablet so Title/Badges (1st), Video (2nd), and Step Nav (3rd) stack cleanly */}
            <div className="flex-1 min-w-0 flex flex-col justify-between max-lg:contents">
              <div className="w-full text-left max-lg:text-center max-lg:order-1">
                <h1 className="w-full text-center lg:text-left font-bold tracking-tight text-[#2d1c10] text-[28px] min-[400px]:max-[519px]:text-[31px] leading-[1.15] max-[519px]:whitespace-normal min-[520px]:max-lg:text-[length:clamp(22px,4.5vw,42px)] min-[520px]:max-lg:tracking-[-0.03em] min-[520px]:max-lg:leading-tight min-[520px]:max-lg:whitespace-nowrap lg:text-3xl lg:leading-tight">
                  <span className="block w-full text-center lg:text-left">Nextcloud AIO Getting Started Guide</span>
                </h1>
                <p className="w-full max-w-none text-xs min-[520px]:max-lg:text-sm text-[#6b4c35] mt-2.5 leading-relaxed text-justify">
                  Enterprise personal cloud setup: Full <strong>Google Photos & Drive replacement</strong> via <strong>Docker AIO</strong> + <strong>Tailscale Serve HTTPS</strong>. Delivers native automatic background camera backup, web file portal, AI photo album indexing (Memories), automated 3-2-1 BorgBackup snapshots, and local drive storage on <code className="text-amber-800 font-semibold font-mono bg-amber-100/60 px-1 py-0.5 rounded">D:\PersonalCloud</code> with 0 open router ports and zero domain subscription costs.
                </p>

                {/* Best Points Feature Highlights (Full-Width 2-Column Grid) */}
                <div className="grid grid-cols-2 gap-x-4 max-lg:gap-x-5 min-[520px]:max-lg:gap-x-12 sm:gap-x-6 gap-y-1.5 pt-3 max-lg:w-fit max-lg:mx-auto lg:w-full text-left">
                  <span className="inline-flex items-start gap-2 text-[11px] sm:text-xs font-medium text-[#4a2e1b] leading-snug">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-[5px]" />
                    <span>Google Photos & Drive Clone</span>
                  </span>
                  <span className="inline-flex items-start gap-2 text-[11px] sm:text-xs font-medium text-[#4a2e1b] leading-snug">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-[5px]" />
                    <span>Auto Camera Roll Sync (5G)</span>
                  </span>
                  <span className="inline-flex items-start gap-2 text-[11px] sm:text-xs font-medium text-emerald-800 leading-snug">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-[5px]" />
                    <span>Free Tailscale HTTPS</span>
                  </span>
                  <span className="inline-flex items-start gap-2 text-[11px] sm:text-xs font-medium text-[#4a2e1b] leading-snug">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0 mt-[5px]" />
                    <span>3-2-1 BorgBackup Redundancy</span>
                  </span>
                  <span className="max-lg:col-span-2 max-lg:justify-self-center inline-flex items-start gap-2 text-[11px] sm:text-xs font-medium text-[#4a2e1b] leading-snug">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-[5px]" />
                    <span>D:\PersonalCloud Native Mount</span>
                  </span>
                </div>
              </div>

              {/* Step Navigation Bar for Nextcloud - Bottom-Left on Desktop; 3rd (Below Video) on Mobile & Tablet */}
              {renderStepTrackerNav()}
            </div>

            {/* Right Column on Desktop; 2nd (Directly Below Description Block) on Mobile & Tablet */}
            <div className="max-lg:order-2 w-full lg:w-[420px] xl:w-[460px] lg:max-w-[560px] shrink-0 self-stretch lg:self-start">
              <div className="relative w-full rounded-2xl border border-amber-900/40 bg-[#1c120c] p-1.5 min-[480px]:max-lg:p-0 lg:p-2 shadow-md overflow-hidden transition-all hover:border-amber-500/60 hover:shadow-amber-950/40">
                {!isPlayingWalkthrough ? (
                  <button
                    type="button"
                    onClick={() => setIsPlayingWalkthrough(true)}
                    className="group relative aspect-video w-full rounded-xl min-[480px]:max-lg:rounded-2xl overflow-hidden bg-black flex flex-col items-center justify-center select-none cursor-pointer focus:outline-none"
                    aria-label="Play Nextcloud AIO Walkthrough Video"
                  >
                    {/* Background Preview Video (First Frame preview) */}
                    <video
                      src="/nextcloud_walkthrough.mp4#t=0.5"
                      preload="metadata"
                      muted
                      playsInline
                      className="absolute inset-0 w-full h-full object-cover opacity-65 group-hover:opacity-80 group-hover:scale-105 transition-all duration-500 pointer-events-none"
                    />

                    {/* Dark Scrim */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/50 pointer-events-none" />

                    {/* Amber Circular Play Button */}
                    <div className="relative z-10 w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-amber-500 group-hover:bg-amber-400 text-slate-950 flex items-center justify-center shadow-xl shadow-black/80 transition-all duration-300 group-hover:scale-110 active:scale-95">
                      <Play className="w-5 h-5 sm:w-5.5 sm:h-5.5 fill-current ml-0.5" />
                    </div>
                  </button>
                ) : (
                  <div className="relative aspect-video w-full rounded-xl min-[480px]:max-lg:rounded-2xl overflow-hidden bg-black shadow-inner flex items-center justify-center">
                    <video
                      src="/nextcloud_walkthrough.mp4"
                      controls
                      autoPlay
                      preload="metadata"
                      playsInline
                      className="w-full h-full object-contain block bg-black"
                    >
                      <source src="/nextcloud_walkthrough.mp4" type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                    <button
                      type="button"
                      onClick={() => setIsPlayingWalkthrough(false)}
                      className="absolute top-2.5 right-2.5 px-2 py-1 rounded-md bg-black/85 hover:bg-black text-amber-300 hover:text-white border border-amber-500/40 text-[11px] font-semibold flex items-center gap-1 z-20 cursor-pointer shadow-md backdrop-blur-xs transition-colors"
                      title="Close player and return to preview"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Close</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* SFTP PROCEDURE (5 MIN) */}
      {/* ========================================================================= */}
      {engine === 'sftp' && (
        <div className="p-4 min-[520px]:p-6 lg:p-8 bg-slate-900/70 rounded-2xl border border-slate-800 space-y-6 overflow-hidden">
          {/* STEP 1: Tailscale & FileZilla Server (Merged) */}
          {activeMinute === 1 && (
            <div>
              <div className="flex flex-col min-[520px]:flex-row min-[520px]:items-center justify-between gap-2 -mx-1.5 -mt-1.5 min-[520px]:-mx-3 min-[520px]:-mt-3 lg:-mx-5 lg:-mt-5 text-left">
                <div>
                  <h2 className="text-xl font-bold text-white text-left">
                    1. Install Tailscale & FileZilla Server
                  </h2>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed -mx-1.5 min-[520px]:-mx-3 lg:-mx-5 mb-3 text-left">
                Install both prerequisites on your laptop. <strong>Tailscale</strong> creates a secure encrypted point-to-point mesh network with zero router port forwarding, and <strong>FileZilla Server</strong> runs as an ultra-lightweight native Windows service (~15 MB RAM) to stream your files directly from disk.
              </p>

              <div className="grid grid-cols-1 min-[520px]:grid-cols-2 gap-2 px-2 pb-2 pt-0 -mx-4 -mb-4 min-[520px]:-mx-6 min-[520px]:-mb-6 lg:-mx-8 lg:-mb-8">
                {/* Tailscale Card */}
                <div className="p-4 min-[520px]:p-5 lg:p-6 bg-slate-950 rounded-lg border border-slate-800 shadow-none space-y-3 text-xs">
                  <div className="font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>1. Tailscale Private Mesh Network</span>
                  </div>
                  <ul className="space-y-2 text-slate-300">
                    <li className="flex items-start gap-2">
                      <span className="font-mono text-cyan-400">1.</span>
                      <span>Download Tailscale for Windows: <a href="https://tailscale.com/download" target="_blank" rel="noopener noreferrer" className="text-cyan-300 underline inline-flex items-center gap-0.5">tailscale.com <ExternalLink className="w-2.5 h-2.5" /></a></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-mono text-cyan-400">2.</span>
                      <span>Install & log in with your Google, Microsoft, or GitHub account.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-mono text-cyan-400">3.</span>
                      <span>Install Tailscale on your mobile phone (App Store / Play Store) and log into the <strong>exact same account</strong>.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-mono text-cyan-400">4.</span>
                      <span>
                        After login, copy your laptop/PC Tailscale IPv4 address (e.g., <code className="px-1.5 py-0.5 bg-slate-900 border border-cyan-500/30 text-cyan-300 font-mono text-[11px] rounded font-semibold">100.116.48.9</code>).
                      </span>
                    </li>
                  </ul>
                </div>

                {/* FileZilla Server Card */}
                <div className="p-4 min-[520px]:p-5 lg:p-6 bg-slate-950 rounded-lg border border-slate-800 shadow-none space-y-3 text-xs">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Server className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>2. FileZilla Server Daemon</span>
                  </div>
                  <ol className="space-y-2 text-slate-300">
                    <li className="flex items-start gap-2">
                      <span className="font-mono text-cyan-400">1.</span>
                      <span>Download FileZilla Server for Windows: <a href="https://filezilla-project.org/download.php?type=server" target="_blank" rel="noopener noreferrer" className="text-cyan-300 underline inline-flex items-center gap-0.5">filezilla-project.org <ExternalLink className="w-2.5 h-2.5" /></a></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-mono text-cyan-400">2.</span>
                      <span>Install as a standard Windows Service (starts automatically on boot).</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-mono text-cyan-400">3.</span>
                      <span>Launch <strong>FileZilla Server Administration</strong> (connect to <code className="font-mono text-slate-200">100.116.48.9</code>).</span>
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Storage Mount & Connection Instructions */}
          {activeMinute === 2 && (
            <div>
              <div className="flex flex-col min-[520px]:flex-row min-[520px]:items-center justify-between gap-2 -mx-1.5 -mt-1.5 min-[520px]:-mx-3 min-[520px]:-mt-3 lg:-mx-5 lg:-mt-5 text-left">
                <div>
                  <h2 className="text-xl font-bold text-[#2d1c10] text-left">
                    2. Configure User & Storage Mount
                  </h2>
                </div>
              </div>

              {/* Point directly under Configure user header (like ref image) */}
              <p className="text-xs text-[#6b4c35] leading-relaxed -mx-1.5 min-[520px]:-mx-3 lg:-mx-5 mb-3 text-left">
                Launch <strong>FileZilla Server Administration</strong> and click the <strong>Connect to Server...</strong> button in the center of your window (or press <kbd className="px-1.5 py-0.5 text-[11px] font-mono bg-[#f5ece1] border border-[#dfcebd] rounded text-[#2d1c10]">Enter</kbd>). Then complete the 4 steps below:
              </p>

              {/* 4 Steps in 2-Column Grid (Left & Right) */}
              <div className="grid grid-cols-1 min-[520px]:grid-cols-2 gap-2 px-2 pb-2 pt-0 -mx-4 -mb-4 min-[520px]:-mx-6 min-[520px]:-mb-6 lg:-mx-8 lg:-mb-8">
                {/* Step 1: Set Listener Protocol (Recommended) */}
                <div className="max-lg:p-2.5 lg:p-6 bg-white rounded-lg border border-[#dfcebd] shadow-none space-y-3 max-lg:space-y-2 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 max-lg:gap-1.5 max-lg:min-w-0 font-bold text-[#2d1c10] text-sm">
                      <span className="px-2 py-0.5 max-lg:px-1.5 max-lg:py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900 text-xs max-lg:text-[10.5px] max-lg:leading-tight max-lg:whitespace-nowrap max-lg:shrink-0 font-mono font-bold">
                        Step 1
                      </span>
                      <h4 className="font-bold max-lg:whitespace-nowrap max-lg:min-w-0 max-lg:truncate max-lg:text-[11px] min-[400px]:max-[519px]:text-[12.5px] min-[520px]:max-md:text-[10px] md:max-lg:text-[11.5px] max-lg:leading-tight max-lg:tracking-tight">Set Listener Protocol (Recommended)</h4>
                    </div>
                    <div className="text-xs text-[#6b4c35] space-y-2 max-lg:space-y-1.5 pl-1 max-lg:pl-0 pt-2 max-lg:pt-1.5 leading-relaxed">
                      <p className="font-medium text-[#2d1c10]">
                        Under <strong>Server listeners</strong> where you are right now:
                      </p>
                      <ul className="space-y-1.5 list-disc pl-5 max-lg:pl-4">
                        <li>
                          Click the dropdown under <strong>Protocol</strong> for{' '}
                          <code className="font-mono text-amber-950 font-bold bg-[#f5ece1] px-2 py-0.5 min-[520px]:max-lg:inline-block min-[520px]:max-lg:px-1.5 min-[520px]:max-lg:text-[10.5px] min-[520px]:max-lg:whitespace-nowrap rounded border border-[#dfcebd] shadow-2xs">
                            100.116.48.9 (Port 22)
                          </code>.
                        </li>
                        <li>
                          Change it to <strong className="text-amber-950 bg-amber-100/70 px-1.5 py-0.5 min-[520px]:max-lg:inline-block min-[520px]:max-lg:leading-snug min-[520px]:max-lg:text-[11px] rounded border border-amber-300">Allow explicit FTP over TLS (or Insecure plain FTP)</strong>.
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Step 2: Click "Users" on the Left Sidebar */}
                <div className="max-lg:p-2.5 lg:p-6 bg-white rounded-lg border border-[#dfcebd] shadow-none space-y-3 max-lg:space-y-2 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 max-lg:gap-1.5 max-lg:min-w-0 font-bold text-[#2d1c10] text-sm">
                      <span className="px-2 py-0.5 max-lg:px-1.5 max-lg:py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900 text-xs max-lg:text-[10.5px] max-lg:leading-tight max-lg:whitespace-nowrap max-lg:shrink-0 font-mono font-bold">
                        Step 2
                      </span>
                      <h4 className="font-bold max-lg:whitespace-nowrap max-lg:min-w-0 max-lg:truncate max-lg:text-[11px] min-[400px]:max-[519px]:text-[12.5px] min-[520px]:max-md:text-[10px] md:max-lg:text-[11.5px] max-lg:leading-tight max-lg:tracking-tight">Click &quot;Users&quot; on Left Sidebar</h4>
                    </div>
                    <div className="text-xs text-[#6b4c35] space-y-2 max-lg:space-y-1.5 pl-1 max-lg:pl-0 pt-2 max-lg:pt-1.5 leading-relaxed">
                      <ul className="space-y-1.5 list-disc pl-5 max-lg:pl-4">
                        <li>In the left panel, click on <strong>Users</strong> (under <em>Rights management</em>).</li>
                        <li>Click the <strong>Add</strong> button on the right.</li>
                        <li>
                          Enter your mobile username: e.g.{' '}
                          <code className="font-mono text-amber-950 font-bold bg-[#f5ece1] px-2 py-0.5 rounded border border-[#dfcebd] shadow-2xs">
                            {username || 'vaultuser'}
                          </code>{' '}
                          and click <strong>OK</strong>.
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Step 3: Set Your Password */}
                <div className="max-lg:p-2.5 lg:p-6 bg-white rounded-lg border border-[#dfcebd] shadow-none space-y-3 max-lg:space-y-2 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 max-lg:gap-1.5 max-lg:min-w-0 font-bold text-[#2d1c10] text-sm">
                      <span className="px-2 py-0.5 max-lg:px-1.5 max-lg:py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900 text-xs max-lg:text-[10.5px] max-lg:leading-tight max-lg:whitespace-nowrap max-lg:shrink-0 font-mono font-bold">
                        Step 3
                      </span>
                      <h4 className="font-bold max-lg:whitespace-nowrap max-lg:min-w-0 max-lg:truncate max-lg:text-[11px] min-[400px]:max-[519px]:text-[12.5px] min-[520px]:max-md:text-[10px] md:max-lg:text-[11.5px] max-lg:leading-tight max-lg:tracking-tight">Set Your Password</h4>
                    </div>
                    <div className="text-xs text-[#6b4c35] space-y-2 max-lg:space-y-1.5 pl-1 max-lg:pl-0 pt-2 max-lg:pt-1.5 leading-relaxed">
                      <ul className="space-y-1.5 list-disc pl-5 max-lg:pl-4">
                        <li>With your new user selected, look under <strong>Credentials (Authentication)</strong>.</li>
                        <li>Choose <strong>Require password to log in</strong>.</li>
                        <li>Put strong password as correct manner.</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Step 4: Choose Your Storage Folder (Mount Points) */}
                <div className="max-lg:p-2.5 lg:p-6 bg-white rounded-lg border border-[#dfcebd] shadow-none space-y-3 max-lg:space-y-2 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 max-lg:gap-1.5 max-lg:min-w-0 font-bold text-[#2d1c10] text-sm">
                      <span className="px-2 py-0.5 max-lg:px-1.5 max-lg:py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900 text-xs max-lg:text-[10.5px] max-lg:leading-tight max-lg:whitespace-nowrap max-lg:shrink-0 font-mono font-bold">
                        Step 4
                      </span>
                      <h4 className="font-bold max-lg:whitespace-nowrap max-lg:min-w-0 max-lg:truncate max-lg:text-[11px] min-[400px]:max-[519px]:text-[12.5px] min-[520px]:max-md:text-[10px] md:max-lg:text-[11.5px] max-lg:leading-tight max-lg:tracking-tight">Choose Storage Folder (Mount Points)</h4>
                    </div>
                    <div className="text-xs text-[#6b4c35] space-y-2.5 max-lg:space-y-2 pl-1 max-lg:pl-0 pt-2 max-lg:pt-1.5 leading-relaxed">
                      <p>In user settings on the left, click <strong>Mount points</strong>, then click <strong>Add</strong>:</p>

                      <div className="grid grid-cols-1 min-[520px]:max-lg:grid-cols-1 lg:grid-cols-2 gap-1.5 lg:gap-2 font-mono text-[11px] lg:text-xs">
                        <div className="p-2 min-[520px]:max-lg:px-2.5 min-[520px]:max-lg:py-2 lg:p-2.5 bg-[#f5ece1] rounded-lg border border-[#dfcebd] flex items-center justify-between gap-2 min-w-0">
                          <span className="text-[#7d5b3f] shrink-0">Virtual:</span>
                          <span className="text-amber-950 font-bold bg-white px-1.5 lg:px-2 py-0.5 rounded border border-[#dfcebd] whitespace-nowrap shrink-0">Type /</span>
                        </div>
                        <div className="p-2 min-[520px]:max-lg:px-2.5 min-[520px]:max-lg:py-2 lg:p-2.5 bg-[#f5ece1] rounded-lg border border-[#dfcebd] flex items-center justify-between gap-2 min-w-0">
                          <span className="text-[#7d5b3f] shrink-0">Native:</span>
                          <span className="text-emerald-900 font-bold bg-white px-1.5 lg:px-2 py-0.5 rounded border border-[#dfcebd] whitespace-nowrap shrink-0">
                            Type C:\ or D:\
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-1">
                        <p className="font-semibold text-[#2d1c10]">Under Permissions, check:</p>
                        <div className="grid grid-cols-2 min-[520px]:max-lg:grid-cols-2 lg:grid-cols-4 gap-1.5 font-mono text-[10.5px] lg:text-xs">
                          <div className="p-1.5 min-[520px]:max-lg:px-2 bg-emerald-50 rounded border border-emerald-300 text-emerald-950 font-bold flex items-center gap-1.5 min-w-0">
                            <span className="text-emerald-700 shrink-0">☑</span>
                            <span className="whitespace-nowrap">Read</span>
                          </div>
                          <div className="p-1.5 min-[520px]:max-lg:px-2 bg-emerald-50 rounded border border-emerald-300 text-emerald-950 font-bold flex items-center gap-1.5 min-w-0">
                            <span className="text-emerald-700 shrink-0">☑</span>
                            <span className="whitespace-nowrap">Write</span>
                          </div>
                          <div className="p-1.5 min-[520px]:max-lg:px-2 bg-emerald-50 rounded border border-emerald-300 text-emerald-950 font-bold flex items-center gap-1.5 min-w-0">
                            <span className="text-emerald-700 shrink-0">☑</span>
                            <span className="whitespace-nowrap">Delete</span>
                          </div>
                          <div className="p-1.5 min-[520px]:max-lg:px-2 bg-emerald-50 rounded border border-emerald-300 text-emerald-950 font-bold flex items-center gap-1.5 min-w-0">
                            <span className="text-emerald-700 shrink-0">☑</span>
                            <span className="whitespace-nowrap">Create dir</span>
                          </div>
                        </div>
                      </div>

                      {/* Click Apply & OK instruction at the bottom of Step 4 */}
                      <div className="pt-2">
                        <p className="font-semibold text-amber-950 flex items-center gap-1.5 text-xs">
                          <span>Click</span>
                          <strong className="px-2 py-0.5 bg-amber-100 rounded border border-amber-300 text-amber-950 font-bold">Apply &amp; OK</strong>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {activeMinute === 3 && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 -mx-1.5 -mt-1.5 min-[520px]:-mx-3 min-[520px]:-mt-3 lg:-mx-5 lg:-mt-5 text-left">
                <div>
                  <h2 className="text-xl font-bold text-white text-left">
                    3. Open Firewall Port 22 & Configure 24/7 Power Plan
                  </h2>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed -mx-1.5 min-[520px]:-mx-3 lg:-mx-5 mb-3 text-left">
                Open <strong>PowerShell as Administrator</strong> and run the combined command below. This enables TCP Port 22 in Windows Defender Firewall (safe because only Tailscale peers can reach it) and prevents your laptop from sleeping when the lid is closed.
              </p>

              <div className="relative group -mx-4 -mb-4 min-[520px]:-mx-6 min-[520px]:-mb-6 lg:-mx-8 lg:-mb-8">
                <div className="flex items-center justify-between px-4 min-[520px]:px-6 lg:px-8 py-2.5 bg-slate-950 border-t border-slate-800 text-[11px] font-mono text-slate-400">
                  <span>PowerShell (Administrator)</span>
                  <button
                    onClick={() => copyToClipboard(sftpPowerShell, 'pwr-sftp')}
                    className="flex items-center gap-1 text-cyan-300 hover:text-white cursor-pointer"
                  >
                    {copiedId === 'pwr-sftp' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'pwr-sftp' ? 'Copied to Clipboard!' : 'Copy'}</span>
                  </button>
                </div>

                <pre className="w-full px-4 py-4 min-[520px]:px-6 min-[520px]:py-5 lg:px-8 lg:py-6 bg-slate-950 border-t border-slate-800 rounded-none font-mono text-xs text-cyan-300 overflow-x-auto leading-relaxed">
                  {sftpPowerShell}
                </pre>
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {activeMinute === 4 && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 -mx-1.5 -mt-1.5 min-[520px]:-mx-3 min-[520px]:-mt-3 lg:-mx-5 lg:-mt-5 text-left">
                <div>
                  <h2 className="text-xl font-bold text-white text-left">
                    4. Connect Mobile Phone over 5G
                  </h2>
                </div>
              </div>

              <div className={`px-4 py-4 min-[520px]:px-6 min-[520px]:py-5 lg:px-8 lg:py-6 -mx-4 min-[520px]:-mx-6 lg:-mx-8 bg-slate-950 rounded-none border-t border-slate-800 shadow-none space-y-4 text-xs ${completedMinutes.includes(4) ? 'border-b' : '-mb-4 min-[520px]:-mb-6 lg:-mb-8'}`}>
                <div className="font-bold text-white flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-cyan-400" />
                  <span>Mobile App Connection Card:</span>
                </div>

                {/* Step-by-Step Instructions */}
                <div className="p-3.5 bg-slate-900 rounded-lg border border-slate-800 space-y-2.5">
                  <div className="text-xs font-semibold text-slate-200">
                    Step-by-Step Instructions:
                  </div>
                  <ol className="space-y-2 text-slate-300 text-xs">
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center justify-center text-[10px] font-mono shrink-0 font-bold mt-0.5">
                        1
                      </span>
                      <span>
                        Open after installing{' '}
                        <a
                          href="https://play.google.com/store/apps/details?id=com.cxinventor.file.explorer&pcampaignid=web_share"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-300 hover:text-white underline font-semibold inline-flex items-center gap-0.5"
                          title="Install CX File Explorer from Google Play Store"
                        >
                          CX File Explorer
                          <ExternalLink className="w-2.5 h-2.5 text-cyan-400/80" />
                        </a>
                        , then click on <strong>Network</strong>.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center justify-center text-[10px] font-mono shrink-0 font-bold mt-0.5">
                        2
                      </span>
                      <span>
                        Click on <strong>+ new location</strong>.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center justify-center text-[10px] font-mono shrink-0 font-bold mt-0.5">
                        3
                      </span>
                      <span>
                        Click on <strong>Remote</strong>, select <strong>FTP</strong>, and in FTP select <strong>FTPS</strong>.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center justify-center text-[10px] font-mono shrink-0 font-bold mt-0.5">
                        4
                      </span>
                      <span>
                        Proceed with your details using the connection settings below:
                      </span>
                    </li>
                  </ol>
                </div>

                <div className="grid grid-cols-2 min-[520px]:grid-cols-3 lg:grid-cols-5 gap-2 font-mono text-[11px]">
                  <div className="p-2.5 bg-slate-900 rounded border border-slate-800 flex flex-col justify-between">
                    <span className="text-slate-400 text-[10px]">Connection Type:</span>
                    <span className="text-white font-bold text-xs mt-1">FTPS</span>
                  </div>
                  <div className="p-2.5 bg-slate-900 rounded border border-slate-800 flex flex-col justify-between">
                    <span className="text-slate-400 text-[10px]">Remote Host / Server:</span>
                    <span className="text-cyan-300 font-bold text-xs mt-1">{tailscaleIp}</span>
                  </div>
                  <div className="p-2.5 bg-slate-900 rounded border border-slate-800 flex flex-col justify-between">
                    <span className="text-slate-400 text-[10px]">Port:</span>
                    <span className="text-white font-bold text-xs mt-1">22</span>
                  </div>
                  <div className="p-2.5 bg-slate-900 rounded border border-slate-800 flex flex-col justify-between">
                    <span className="text-slate-400 text-[10px]">Username:</span>
                    <span className="text-emerald-300 font-bold text-xs mt-1">{username}</span>
                  </div>
                  <div className="p-2.5 bg-slate-900 rounded border border-slate-800 flex flex-col justify-between">
                    <span className="text-slate-400 text-[10px]">Password:</span>
                    <span className="text-amber-300 font-bold text-xs mt-1 tracking-wider">******</span>
                  </div>
                </div>

                <div className="flex flex-col min-[520px]:flex-row items-start min-[520px]:items-center justify-between gap-3 pt-2">
                  <p className="text-[11px] text-slate-400">
                    Ensure the Tailscale VPN key toggle is <strong>ACTIVE</strong> on your phone before tapping Connect.
                  </p>
                  <button
                    onClick={() => markMinuteCompleted(4)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded transition-colors cursor-pointer shrink-0 shadow-xs"
                  >
                    Mobile Connected ✓
                  </button>
                </div>
              </div>

              {completedMinutes.includes(4) && (
                <div className="mt-4 p-4 bg-emerald-950/30 border border-emerald-500/40 rounded-xl text-center space-y-2">
                  <div className="inline-flex items-center gap-2 text-emerald-300 font-bold text-sm">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <span>Direct SFTP Setup Complete!</span>
                  </div>
                  <p className="text-xs text-slate-300 max-w-lg mx-auto">
                    Your laptop is now a 24/7 private cloud. You can stream 4K movies, access uncompressed camera RAW files, and manage your hard drive from anywhere in the world.
                  </p>
                  <div className="flex justify-center gap-2 pt-1">
                    {onOpenRunbookExport && (
                      <button
                        onClick={onOpenRunbookExport}
                        className="px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded transition-colors cursor-pointer"
                      >
                        Export Standalone Runbook (.md)
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 5: Controls */}
          {activeMinute === 5 && renderControlsTab(5)}
        </div>
      )}

      {/* ========================================================================= */}
      {/* NEXTCLOUD AIO PROCEDURE (5 MIN) */}
      {/* ========================================================================= */}
      {engine === 'nextcloud' && (
        <div className="p-4 min-[520px]:p-6 lg:p-8 bg-slate-900/70 rounded-2xl border border-slate-800 space-y-6 overflow-hidden">
          {/* MINUTE 1 */}
          {activeMinute === 1 && (
            <div>
              <div className="flex flex-col min-[520px]:flex-row min-[520px]:items-center justify-between gap-2 -mx-1.5 -mt-1.5 min-[520px]:-mx-3 min-[520px]:-mt-3 lg:-mx-5 lg:-mt-5 text-left">
                <div>
                  <h2 className="text-xl font-bold text-white text-left">
                    1. Verify Docker Desktop + WSL2 & Tailscale Mesh IP
                  </h2>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed -mx-1.5 min-[520px]:-mx-3 lg:-mx-5 mb-3 text-left">
                Nextcloud All-in-One (AIO) runs under Docker with a WSL2 Linux backend. It gives you Google Photos facial recognition, camera roll synchronization, and web file browsing—all secured through your private Tailscale WireGuard mesh.
              </p>

              <div className="px-4 py-4 min-[520px]:px-6 min-[520px]:py-5 lg:px-8 lg:py-6 -mx-4 -mb-4 min-[520px]:-mx-6 min-[520px]:-mb-6 lg:-mx-8 lg:-mb-8 bg-slate-950 rounded-none border-t border-slate-800 shadow-none space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Container className="w-4 h-4 text-cyan-400" />
                    <span>Prerequisites Checklist:</span>
                  </div>
                </div>

                <ul className="space-y-2 text-slate-300">
                  <li className="flex items-start gap-2">
                    <span className="font-mono text-cyan-400">1.</span>
                    <span>
                      Download & install <a href="https://www.docker.com/products/docker-desktop/" target="_blank" rel="noopener noreferrer" className="text-cyan-300 hover:text-cyan-200 underline inline-flex items-center gap-0.5 font-medium">Docker Desktop for Windows <ExternalLink className="w-2.5 h-2.5" /></a> with <strong>Use the WSL 2 based engine</strong> enabled.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-mono text-cyan-400">2.</span>
                    <span>Ensure Tailscale is connected on both Windows and your smartphone.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-mono text-cyan-400">3.</span>
                    <span>Verify in PowerShell: <code className="text-cyan-300 font-mono">wsl --status</code> returns Version 2.</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* MINUTE 2 */}
          {activeMinute === 2 && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 -mx-1.5 -mt-1.5 min-[520px]:-mx-3 min-[520px]:-mt-3 lg:-mx-5 lg:-mt-5 text-left">
                <div>
                  <h2 className="text-xl font-bold text-white text-left">
                    2. Deploy Nextcloud AIO Mastercontainer
                  </h2>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed -mx-1.5 min-[520px]:-mx-3 lg:-mx-5 mb-3 text-left">
                Run this single command in PowerShell or terminal. It pulls the official Nextcloud AIO supervisor image which manages database, Redis cache, and storage containers automatically.
              </p>

              <div className="relative group -mx-4 min-[520px]:-mx-6 lg:-mx-8">
                <div className="flex items-center justify-between px-4 min-[520px]:px-6 lg:px-8 py-2.5 bg-slate-950 border-t border-slate-800 text-[11px] font-mono text-slate-400">
                  <span>PowerShell / Command Prompt (Docker CLI)</span>
                  <button
                    onClick={() => copyToClipboard(nextcloudDockerCmd, 'docker-run')}
                    className="flex items-center gap-1 text-cyan-300 hover:text-white cursor-pointer"
                  >
                    {copiedId === 'docker-run' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'docker-run' ? 'Copied Command!' : 'Copy Docker Run'}</span>
                  </button>
                </div>

                <pre className="w-full px-4 py-4 min-[520px]:px-6 min-[520px]:py-5 lg:px-8 lg:py-6 bg-slate-950 border-t border-slate-800 rounded-none font-mono text-xs text-emerald-300 overflow-x-auto leading-relaxed">
                  {nextcloudDockerCmd}
                </pre>
              </div>

              <div className="px-4 py-4 min-[520px]:px-6 min-[520px]:py-4 lg:px-8 lg:py-5 -mx-4 -mb-4 min-[520px]:-mx-6 min-[520px]:-mb-6 lg:-mx-8 lg:-mb-8 bg-slate-950 rounded-none border-t border-slate-800 shadow-none text-xs">
                <div className="space-y-0.5">
                  <span className="font-bold text-white block">Nextcloud AIO Admin Interface:</span>
                  <span className="text-slate-400">
                    Once the container starts, open in your browser: <code className="text-cyan-300 font-mono">https://localhost:8080</code>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* MINUTE 3 */}
          {activeMinute === 3 && (
            <div>
              <div className="flex flex-col min-[520px]:flex-row min-[520px]:items-center justify-between gap-2 -mx-1.5 -mt-1.5 min-[520px]:-mx-3 min-[520px]:-mt-3 lg:-mx-5 lg:-mt-5 text-left">
                <div>
                  <h2 className="text-xl font-bold text-white text-left">
                    3. Save Master Passphrase & Mount D:\PersonalCloud
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 min-[520px]:grid-cols-2 gap-2 p-2 -mx-4 -mb-4 min-[520px]:-mx-6 min-[520px]:-mb-6 lg:-mx-8 lg:-mb-8 text-xs">
                {/* Master passphrase card */}
                <div className="p-4 min-[520px]:p-5 lg:p-6 bg-slate-950 rounded-lg border border-slate-800 shadow-none space-y-3">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Key className="w-4 h-4 text-amber-400" />
                    <span>AIO Admin Setup Passphrase:</span>
                  </div>

                  <p className="text-slate-400">
                    When opening <code className="text-slate-200">https://localhost:8080</code>, AIO displays a master password. Copy and save it securely:
                  </p>

                  <div className="p-2.5 bg-slate-900 rounded border border-slate-800 font-mono text-[11px] text-amber-300 flex justify-between items-center">
                    <span className="truncate">{passphrase}</span>
                    <button
                      onClick={() => copyToClipboard(passphrase, 'aio-pass')}
                      className="p-1 text-slate-400 hover:text-white"
                    >
                      {copiedId === 'aio-pass' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <span className="text-[11px] text-slate-500 block">
                    Needed to access container management in the future.
                  </span>
                </div>

                {/* Host partition datadir card */}
                <div className="p-4 min-[520px]:p-5 lg:p-6 bg-slate-950 rounded-lg border border-slate-800 shadow-none space-y-3">
                  <div className="font-bold text-white flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-cyan-400" />
                    <span>Set Host Storage Directory (Datadir):</span>
                  </div>

                  <p className="text-slate-400">
                    In the AIO setup form, enter your dedicated Windows partition to keep data on your hard drive:
                  </p>

                  <div className="p-2.5 bg-slate-900 rounded border border-slate-800 font-mono text-xs text-cyan-300 flex justify-between items-center">
                    <span>{storagePath}</span>
                    <span className="text-slate-500 text-[10px]">Host Partition</span>
                  </div>

                  {/* Addon modules check */}
                  <div className="space-y-1 pt-1">
                    <span className="text-slate-400 text-[11px] font-semibold block">Recommended Addons:</span>
                    <div className="flex flex-wrap gap-2 text-[11px] text-slate-300">
                      <label className="flex items-center gap-1.5 bg-slate-900 px-2 py-1 rounded border border-slate-800 cursor-pointer">
                        <input type="checkbox" checked={memoriesEnabled} onChange={e => setMemoriesEnabled(e.target.checked)} className="accent-cyan-400" />
                        <span>Memories (Photos)</span>
                      </label>
                      <label className="flex items-center gap-1.5 bg-slate-900 px-2 py-1 rounded border border-slate-800 cursor-pointer">
                        <input type="checkbox" checked={borgBackupEnabled} onChange={e => setBorgBackupEnabled(e.target.checked)} className="accent-cyan-400" />
                        <span>BorgBackup (3-2-1)</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MINUTE 4 */}
          {activeMinute === 4 && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 -mx-1.5 -mt-1.5 min-[520px]:-mx-3 min-[520px]:-mt-3 lg:-mx-5 lg:-mt-5 text-left">
                <div>
                  <h2 className="text-xl font-bold text-white text-left">
                    4. Tailscale Serve HTTPS & 24/7 Host Power Plan
                  </h2>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed -mx-1.5 min-[520px]:-mx-3 lg:-mx-5 mb-3 text-left">
                By running <code className="text-cyan-300 font-mono">tailscale serve https</code>, your machine gets an automated valid HTTPS certificate on your Tailscale MagicDNS name (e.g. <code className="text-slate-200">https://vault-host.tailnet.ts.net</code>). <strong>No public domain purchase or port 80/443 router forwarding is needed!</strong>
              </p>

              <div className="relative group -mx-4 -mb-4 min-[520px]:-mx-6 min-[520px]:-mb-6 lg:-mx-8 lg:-mb-8">
                <div className="flex items-center justify-between px-4 min-[520px]:px-6 lg:px-8 py-2.5 bg-slate-950 border-t border-slate-800 text-[11px] font-mono text-slate-400">
                  <span>PowerShell (Administrator)</span>
                  <button
                    onClick={() => copyToClipboard(nextcloudPowerShell, 'pwr-nc')}
                    className="flex items-center gap-1 text-cyan-300 hover:text-white cursor-pointer"
                  >
                    {copiedId === 'pwr-nc' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'pwr-nc' ? 'Copied to Clipboard!' : 'Copy'}</span>
                  </button>
                </div>

                <pre className="w-full px-4 py-4 min-[520px]:px-6 min-[520px]:py-5 lg:px-8 lg:py-6 bg-slate-950 border-t border-slate-800 rounded-none font-mono text-xs text-cyan-300 overflow-x-auto leading-relaxed">
                  {nextcloudPowerShell}
                </pre>
              </div>
            </div>
          )}

          {/* MINUTE 5 */}
          {activeMinute === 5 && (
            <div>
              <div className="flex flex-col min-[520px]:flex-row min-[520px]:items-center justify-between gap-2 -mx-1.5 -mt-1.5 min-[520px]:-mx-3 min-[520px]:-mt-3 lg:-mx-5 lg:-mt-5 text-left">
                <div>
                  <h2 className="text-xl font-bold text-white text-left">
                    5. Connect Nextcloud Mobile App (5G)
                  </h2>
                </div>
              </div>

              <div className={`px-4 py-4 min-[520px]:px-6 min-[520px]:py-5 lg:px-8 lg:py-6 -mx-4 min-[520px]:-mx-6 lg:-mx-8 bg-slate-950 rounded-none border-t border-slate-800 shadow-none space-y-4 text-xs ${completedMinutes.includes(5) ? 'border-b' : '-mb-4 min-[520px]:-mb-6 lg:-mb-8'}`}>
                <div className="flex flex-col min-[520px]:flex-row items-start min-[520px]:items-center justify-between gap-2.5">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Nextcloud iOS / Android Connection:</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => markMinuteCompleted(5)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded transition-colors cursor-pointer"
                    >
                      Confirm Mobile Connected ✓
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 min-[520px]:grid-cols-2 lg:grid-cols-4 gap-2 font-mono text-[11px]">
                  <div className="p-2.5 bg-slate-900 rounded border border-slate-800 flex flex-col justify-between">
                    <span className="text-slate-400 text-[10px]">Server Address:</span>
                    <span className="text-cyan-300 font-bold text-xs mt-1">https://{tailscaleIp}</span>
                  </div>
                  <div className="p-2.5 bg-slate-900 rounded border border-slate-800 flex flex-col justify-between">
                    <span className="text-slate-400 text-[10px]">Tailnet MagicDNS:</span>
                    <span className="text-slate-300 text-xs mt-1">https://vault-host.tailnet.ts.net</span>
                  </div>
                  <div className="p-2.5 bg-slate-900 rounded border border-slate-800 flex flex-col justify-between">
                    <span className="text-slate-400 text-[10px]">Username:</span>
                    <span className="text-emerald-300 font-bold text-xs mt-1">admin</span>
                  </div>
                  <div className="p-2.5 bg-slate-900 rounded border border-slate-800 flex flex-col justify-between">
                    <span className="text-slate-400 text-[10px]">Target Drive:</span>
                    <span className="text-white font-bold text-xs mt-1">{storagePath}</span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400">
                  In the app settings, turn on <strong>Auto-upload &gt; Camera</strong> to automatically backup phone photos over 5G.
                </p>
              </div>

              {completedMinutes.includes(5) && (
                <div className="mt-4 p-4 bg-emerald-950/30 border border-emerald-500/40 rounded-xl text-center space-y-2">
                  <div className="inline-flex items-center gap-2 text-emerald-300 font-bold text-sm">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <span>5-Minute Nextcloud AIO Stack Setup Complete!</span>
                  </div>
                  <p className="text-xs text-slate-300 max-w-lg mx-auto">
                    Your personal Google Drive & Google Photos alternative is active. All data lives on your local partition <code className="text-cyan-300">{storagePath}</code> with private Tailscale HTTPS encryption.
                  </p>
                  <div className="flex justify-center gap-2 pt-1">
                    {onOpenRunbookExport && (
                      <button
                        onClick={onOpenRunbookExport}
                        className="px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded transition-colors cursor-pointer"
                      >
                        Export Standalone Runbook (.md)
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Footer Navigation Bar */}
      <div className="flex items-center justify-between pt-5 text-xs">
        {activeMinute > 1 ? (
          <button
            onClick={() => handleMinuteChange(Math.max(1, activeMinute - 1))}
            className="flex items-center gap-1.5 px-3 py-1.5 font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Step {activeMinute - 1}</span>
          </button>
        ) : (
          <div />
        )}

        {activeMinute < currentSteps.length ? (
          <button
            onClick={() => {
              markMinuteCompleted(activeMinute);
              handleMinuteChange(Math.min(currentSteps.length, activeMinute + 1));
            }}
            className="flex items-center gap-2 px-4 py-2 font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-md transition-colors cursor-pointer shadow-xs"
          >
            <Check className="w-4 h-4 text-slate-950" />
            <span>Confirm & Continue to Step {activeMinute + 1}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => {
              markMinuteCompleted(currentSteps.length);
              onNavigate('overview');
            }}
            className="flex items-center gap-1.5 px-4 py-2 font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-md transition-colors cursor-pointer shadow-xs"
          >
            <span>Finish & Return to Workbench</span>
            <Check className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
