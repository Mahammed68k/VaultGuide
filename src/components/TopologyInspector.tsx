import React, { useState, useEffect, useRef } from 'react';
import { Smartphone, Shield, Laptop, Server, Cloud, Layers } from 'lucide-react';

const nodes = [
  {
    id: 'mobile',
    label: 'Mobile Client',
    sub: '5G WireGuard',
    icon: Smartphone,
    details: {
      title: 'Mobile Client Device (Remote Node)',
      description: 'Connects over cellular 5G or foreign Wi-Fi with Tailscale active. WireGuard tunnel routes directly to your host machine.',
      protocol: 'WireGuard / ChaCha20-Poly1305 (256-bit)',
      mtu: '1280 bytes (MSS clamped)',
      portExposure: 'Zero inbound listening ports on phone',
      apps: 'CX File Explorer, Nextcloud Android/iOS'
    }
  },
  {
    id: 'tailscale',
    label: 'Tailscale Mesh',
    sub: 'Encrypted VPN',
    icon: Shield,
    details: {
      title: 'Tailscale Encrypted Mesh Overlay',
      description: 'Traverses NAT and dynamic ISP home IPs via STUN/DERP. Router firewall keeps all public inbound ports completely closed.',
      protocol: 'WireGuard UDP (Point-to-point mesh)',
      ipRange: '100.64.0.0/10 (RFC 6598 CGNAT Space)',
      security: 'Zero Trust Network Architecture (ZTNA), MagicDNS TLS',
      portExposure: 'All public router ports remain 100% closed'
    }
  },
  {
    id: 'host',
    label: 'Host Laptop',
    sub: 'Windows Server',
    icon: Laptop,
    details: {
      title: 'Host Machine & Windows OS Environment',
      description: 'Runs native Windows services and Docker virtualization with power settings configured for 24/7 continuous operation without sleeping.',
      powerState: 'AC Standby: NEVER / Lid Action: DO NOTHING',
      osServices: 'FileZilla Server Service + Docker Desktop (WSL2)',
      firewall: 'Windows Defender Inbound Rule (TCP 22 / 8080 / 443)',
      ramAllocation: '15 MB (SFTP only) to ~2 GB (Nextcloud Docker)'
    }
  },
  {
    id: 'sftpService',
    label: 'Direct SFTP',
    sub: 'Port 22 Native',
    icon: Server,
    details: {
      title: 'FileZilla Server (SSH / SFTP Protocol)',
      description: 'High performance native daemon mapping virtual root "/" to physical partitions (e.g. D:\\) with zero intermediate database overhead.',
      port: 'TCP 22 (SSH File Transfer Protocol)',
      resourceProfile: 'Extremely lightweight (~12–20 MB RAM)',
      scopeGuard: 'Safeguards C:\\Windows by restricting mount point to D:\\',
      bestFor: 'High-speed 4K media streaming and direct raw disk transfers'
    }
  },
  {
    id: 'dockerAio',
    label: 'Nextcloud AIO',
    sub: 'Docker Cloud',
    icon: Layers,
    details: {
      title: 'Nextcloud All-in-One Containerized Stack',
      description: 'Orchestrated container group: Apache web server, PostgreSQL database, Redis caching, Imaginary preview generation, and Notify-Push websockets.',
      ports: '80 (HTTP), 8080 (Master Setup), 443 (Tailscale HTTPS Serve)',
      features: 'Automated background mobile photo upload, web office, public shares',
      fileIndexing: 'Transactional PostgreSQL catalog (synced with occ files:scan)',
      storageMount: 'Direct D:\\PersonalCloud host bind mount + Memories AI'
    }
  },
  {
    id: 'backupStorage',
    label: '3-2-1 Backup',
    sub: 'Borg + Rclone',
    icon: Cloud,
    details: {
      title: 'Automated 3-2-1 Backup Pipeline',
      description: 'Local deduplicated Borg snapshots written nightly to USB Drive E:\\, then synchronized offsite to Backblaze B2 / AWS S3 via Rclone PowerShell task at 4:00 AM.',
      localEngine: 'BorgBackup (Client-side AES-256 deduplicated chunking)',
      offsiteEngine: 'Rclone multi-thread sync with transcript logging',
      schedule: 'Nightly 2:00 AM local snapshot + 4:00 AM offsite sync',
      resilience: 'Immune to host drive failure, accidental deletion, and ransomware'
    }
  }
];

const ACTIVE_CAPSULE_POSITIONS = [
  'translate-x-0 translate-y-0 sm:translate-x-0 sm:translate-y-0 md:translate-x-0 md:translate-y-0',
  'translate-x-full translate-y-0 sm:translate-x-full sm:translate-y-0 md:translate-x-full md:translate-y-0',
  'translate-x-0 translate-y-full sm:translate-x-[200%] sm:translate-y-0 md:translate-x-[200%] md:translate-y-0',
  'translate-x-full translate-y-full sm:translate-x-0 sm:translate-y-full md:translate-x-[300%] md:translate-y-0',
  'translate-x-0 translate-y-[200%] sm:translate-x-full sm:translate-y-full md:translate-x-[400%] md:translate-y-0',
  'translate-x-full translate-y-[200%] sm:translate-x-[200%] sm:translate-y-full md:translate-x-[500%] md:translate-y-0'
] as const;

export const TopologyInspector: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<string>('mobile');
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [pressedIndex, setPressedIndex] = useState<number | null>(null);
  const [isMorphing, setIsMorphing] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; index: number } | null>(null);
  const didDragRef = useRef<boolean>(false);

  // Automatically cycle every 3.5 seconds unless user is hovering/interacting
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setSelectedNode((current) => {
        const currentIndex = nodes.findIndex((n) => n.id === current);
        const nextIndex = (currentIndex + 1) % nodes.length;
        return nodes[nextIndex].id;
      });
    }, 3500);

    return () => clearInterval(timer);
  }, [selectedNode, isPaused]);

  const selectedIndex = Math.max(0, nodes.findIndex((n) => n.id === selectedNode));
  const activeNode = nodes[selectedIndex] || nodes[0];
  const ActiveIcon = activeNode.icon;

  // Pulse the sliding glass lens smoothly when switching active nodes
  useEffect(() => {
    setIsMorphing(true);
    const timer = window.setTimeout(() => setIsMorphing(false), 260);
    return () => window.clearTimeout(timer);
  }, [selectedIndex]);

  const getIndexFromPointer = (clientX: number, clientY: number): number => {
    const track = trackRef.current;
    if (!track) return selectedIndex;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return selectedIndex;

    const width = window.innerWidth;
    const cols = width >= 768 ? 6 : width >= 640 ? 3 : 2;
    const rows = Math.ceil(nodes.length / cols);

    const relX = Math.min(0.9999, Math.max(0, (clientX - rect.left) / rect.width));
    const relY = Math.min(0.9999, Math.max(0, (clientY - rect.top) / rect.height));

    const col = Math.floor(relX * cols);
    const row = Math.floor(relY * rows);
    return Math.min(nodes.length - 1, Math.max(0, row * cols + col));
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const startIdx = getIndexFromPointer(e.clientX, e.clientY);
    dragStartRef.current = { x: e.clientX, y: e.clientY, index: startIdx };
    didDragRef.current = false;
    setPressedIndex(startIdx);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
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
      setIsPaused(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    }

    if (didDragRef.current) {
      const targetIdx = getIndexFromPointer(e.clientX, e.clientY);
      setPressedIndex(targetIdx);
      setSelectedNode((prev) => (nodes[targetIdx].id === prev ? prev : nodes[targetIdx].id));
    }
  };

  const handleTrackPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (start && didDragRef.current) {
      const dx = e.clientX - start.x;
      const landedIdx = getIndexFromPointer(e.clientX, e.clientY);
      if (landedIdx === start.index && Math.abs(dx) >= 24) {
        const step = dx > 0 ? 1 : -1;
        const nextIdx = (start.index + step + nodes.length) % nodes.length;
        setSelectedNode(nodes[nextIdx].id);
      }
    }

    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    if (e.pointerType !== 'mouse') {
      setIsPaused(false);
    }

    dragStartRef.current = null;
    setIsDragging(false);
    setPressedIndex(null);
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 0);
  };

  return (
    <div
      className="space-y-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Liquid-Glass Sliding Capsule Pipeline Nav Bar (MobileBottomNav Pattern) */}
      <div className="relative rounded-[18px] md:rounded-full p-0 liquid-glass-lens-surface bg-gradient-to-b from-[#fffaf4]/75 via-[#fcf8f3]/55 to-[#f5ece1]/68 border border-white/95 ring-1 ring-[#dfcebd]/75 shadow-[0_10px_28px_rgba(45,28,16,0.09),0_2px_8px_rgba(45,28,16,0.05),inset_0_1.5px_2px_rgba(255,255,255,0.96),inset_0_-1.5px_2px_rgba(180,83,9,0.06)] transition-all duration-300">
        {/* Layer 1: Optical Specular Highlights */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[18px] md:rounded-full overflow-hidden"
        >
          <span className="block absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent" />
          <span className="block absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent" />
        </div>

        {/* Layer 2: Interactive Lens Buttons & Morphing Active Glass Capsule (Click, Drag & Swipe) */}
        <div
          ref={trackRef}
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={handleTrackPointerEnd}
          onPointerCancel={handleTrackPointerEnd}
          className={`relative grid grid-cols-2 sm:max-md:grid-cols-3 md:grid-cols-6 items-stretch rounded-[18px] md:rounded-full overflow-hidden touch-pan-y select-none ${
            isDragging ? 'cursor-grabbing' : ''
          }`}
        >
          {/* Dynamic Sliding Liquid-Glass Active Lens Capsule */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 left-0 w-1/2 h-1/3 sm:max-md:w-1/3 sm:max-md:h-1/2 md:w-1/6 md:h-full p-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${ACTIVE_CAPSULE_POSITIONS[selectedIndex]}`}
          >
            <div
              className={`relative w-full h-full rounded-[18px] md:rounded-full liquid-glass-capsule-lens overflow-hidden transition-transform duration-200 ${
                isDragging || isMorphing || pressedIndex === selectedIndex ? 'scale-[1.035]' : 'scale-100'
              } bg-gradient-to-b from-white/95 via-amber-100/42 to-white/75 border border-amber-400/55 shadow-[0_6px_18px_rgba(180,83,9,0.16),inset_0_1.5px_2px_rgba(255,255,255,1),inset_0_-1.5px_2px_rgba(180,83,9,0.12)]`}
            >
              {/* Top Fresnel Convex Arc */}
              <span className="pointer-events-none absolute inset-x-2 top-0.5 h-1/2 rounded-full bg-gradient-to-b from-white/90 to-transparent" />
              {/* Internal Touch Illumination Core */}
              <span
                className={`pointer-events-none absolute inset-0 rounded-[18px] md:rounded-full transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.95)_0%,rgba(254,243,199,0.45)_45%,transparent_75%)] ${
                  isDragging || pressedIndex === selectedIndex ? 'opacity-95' : 'opacity-30'
                }`}
              />
            </div>
          </div>

          {nodes.map((node, idx) => {
            const isSelected = selectedNode === node.id;
            const isPressed = pressedIndex === idx;
            const NodeIcon = node.icon;

            return (
              <button
                key={node.id}
                type="button"
                onClick={() => {
                  if (didDragRef.current) return;
                  setPressedIndex(null);
                  setSelectedNode(node.id);
                }}
                aria-current={isSelected ? 'step' : undefined}
                className={`relative z-10 w-full h-full group flex items-center gap-2.5 md:max-[899.98px]:gap-1.5 min-[900px]:max-lg:gap-2 px-3.5 md:max-[899.98px]:px-2 min-[900px]:max-lg:px-2.5 py-2.5 rounded-[18px] md:rounded-full bg-transparent border border-transparent shadow-none text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 select-none [-webkit-tap-highlight-color:transparent] transition-all duration-200 ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab active:cursor-grabbing'
                } ${isPressed && !isDragging ? 'scale-[0.95]' : 'scale-100'}`}
              >
                {/* Touch Finger-Glow Bloom for Inactive Tabs */}
                {!isSelected && (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 rounded-[18px] md:rounded-full transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.85)_0%,rgba(254,243,199,0.35)_50%,transparent_75%)] ${
                      isPressed ? 'opacity-90' : 'opacity-0 group-hover:opacity-45'
                    }`}
                  />
                )}

                <div
                  className={`relative z-10 p-2 md:max-[899.98px]:p-1 min-[900px]:max-lg:p-1.5 rounded-lg md:rounded-full shrink-0 transition-all duration-200 ${
                    isSelected
                      ? 'bg-amber-600 text-[#fffaf4] shadow-xs scale-105'
                      : 'bg-amber-100/85 text-amber-800 group-hover:bg-amber-200/80 group-hover:scale-105'
                  }`}
                >
                  <NodeIcon className="w-4 h-4 md:max-lg:w-3.5 md:max-lg:h-3.5" />
                </div>
                <div className="relative z-10 min-w-0 flex-1">
                  <div className={`flex items-center gap-1 text-xs md:max-[899.98px]:text-[10px] min-[900px]:max-lg:text-[11px] leading-tight transition-colors ${isSelected ? 'font-bold text-[#2d1c10]' : 'font-semibold text-[#4a3220] group-hover:text-[#2d1c10]'}`}>
                    <span className={`font-mono text-[9px] max-lg:hidden ${isSelected ? 'text-amber-700' : 'text-[#8c6b51]'}`}>
                      {idx + 1}.
                    </span>
                    <span className="truncate">{node.label}</span>
                  </div>
                  <div className={`text-[10px] md:max-[899.98px]:text-[8.5px] min-[900px]:max-lg:text-[9.5px] leading-tight font-mono mt-0.5 truncate transition-colors ${isSelected ? 'text-amber-800 font-medium' : 'text-[#8c6b51]'}`}>
                    {node.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Node Details Box */}
      <div className="relative z-10 p-5 sm:p-6 bg-white rounded-2xl border border-[#efe4d6]/80 shadow-sm transition-colors">
        <div
          key={activeNode.id}
          style={{ animation: 'fade-node-in 0.25s ease-out' }}
          className="space-y-5"
        >
          <div className="flex flex-col sm:flex-row items-start justify-between gap-3 sm:gap-4 w-full">
            <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0 w-full">
              <div className="p-2.5 bg-amber-100/80 rounded-xl text-amber-800 shrink-0">
                <ActiveIcon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm sm:text-[15px] font-bold text-[#2d1c10] leading-snug">{activeNode.details.title}</h4>
                <p className="text-xs text-[#6b4c35] mt-1 w-full leading-relaxed">{activeNode.details.description}</p>
              </div>
            </div>

            <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-100/80 text-amber-900 font-mono text-[11px] font-medium shrink-0 self-start">
              {activeNode.id}
            </span>
          </div>

          {/* Technical Specs Cards */}
          <div className="grid grid-cols-1 sm:max-md:grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4 text-xs">
            {Object.entries(activeNode.details)
              .filter(([k]) => k !== 'title' && k !== 'description')
              .map(([key, val], idx) => (
                <div
                  key={idx}
                  className="px-4 py-3.5 rounded-xl bg-[#f8f3ec] border border-[#efe5d8]/80 space-y-1.5"
                >
                  <span className="text-[10px] uppercase font-mono tracking-wider text-[#9a785c] font-semibold block">
                    {key.replace(/([A-Z])/g, ' $1')}
                  </span>
                  <span className="font-bold text-[#2d1c10] block text-[12.5px] sm:text-[13px] leading-snug">
                    {val}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
