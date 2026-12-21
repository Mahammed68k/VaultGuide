import React, { useState, useEffect, useRef } from 'react';
import { Smartphone, Shield, Laptop, Server, Cloud, Layers } from 'lucide-react';

const nodes = [
  {
    id: 'mobile',
    label: 'Mobile Client',
    mobileLabel: 'Mobile',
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
    mobileLabel: 'Mesh',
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
    mobileLabel: 'Host',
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
    mobileLabel: 'SFTP',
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
    mobileLabel: 'Cloud',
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
    mobileLabel: 'Backup',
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
  'translate-x-0',
  'translate-x-full',
  'translate-x-[200%]',
  'translate-x-[300%]',
  'translate-x-[400%]',
  'translate-x-[500%]'
] as const;

interface TopologyInspectorProps {
  header?: React.ReactNode;
}

export const TopologyInspector: React.FC<TopologyInspectorProps> = ({ header }) => {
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

  const getIndexFromPointer = (clientX: number): number => {
    const track = trackRef.current;
    if (!track) return selectedIndex;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return selectedIndex;
    const relX = Math.min(0.9999, Math.max(0, (clientX - rect.left) / rect.width));
    return Math.min(nodes.length - 1, Math.max(0, Math.floor(relX * nodes.length)));
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const startIdx = getIndexFromPointer(e.clientX);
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
      const targetIdx = getIndexFromPointer(e.clientX);
      setPressedIndex(targetIdx);
      setSelectedNode((prev) => (nodes[targetIdx].id === prev ? prev : nodes[targetIdx].id));
    }
  };

  const handleTrackPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (start && didDragRef.current) {
      const dx = e.clientX - start.x;
      const landedIdx = getIndexFromPointer(e.clientX);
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
      className="bg-[#fcf8f3] rounded-2xl border border-[#dfcebd] shadow-xs overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Header + Liquid-Glass Sliding Capsule Pipeline Nav Bar */}
      <div className="p-3.5 min-[520px]:p-5 md:p-5 xl:p-6 space-y-4">
        {header}

        {/* Softly Matched Sliding Cream Pipeline Nav Bar (Single-Row Across Mobile, Tablet & Desktop) */}
        <div className="relative rounded-full p-0 bg-[#efe4d6]/65 border border-[#dfd0bc]/90 shadow-[inset_0_1px_2px_rgba(45,28,16,0.05)] transition-colors duration-300">
          {/* Interactive Buttons & Sliding Active Capsule (Click, Drag & Swipe) */}
          <div
            ref={trackRef}
            onPointerDown={handleTrackPointerDown}
            onPointerMove={handleTrackPointerMove}
            onPointerUp={handleTrackPointerEnd}
            onPointerCancel={handleTrackPointerEnd}
            className={`relative grid grid-cols-[repeat(6,minmax(0,1fr))] items-stretch rounded-full overflow-hidden touch-pan-y select-none ${
              isDragging ? 'cursor-grabbing' : ''
            }`}
          >
            {/* Softly Matched Sliding Cream Active Capsule */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 left-0 w-1/6 p-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${ACTIVE_CAPSULE_POSITIONS[selectedIndex]}`}
            >
              <div
                className={`relative w-full h-full rounded-full transition-transform duration-200 ${
                  isDragging || isMorphing || pressedIndex === selectedIndex ? 'scale-[0.985]' : 'scale-100'
                } bg-[#fcf8f3]/95 border border-[#d8c4ad]/90 shadow-[0_1px_4px_rgba(45,28,16,0.08)]`}
              />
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
                  aria-label={node.label}
                  aria-current={isSelected ? 'step' : undefined}
                  className={`relative z-10 w-full h-full min-w-0 group flex flex-col lg:flex-row items-center justify-center lg:justify-start lg:gap-1.5 xl:gap-2 py-2 px-1 lg:px-2.5 xl:px-3.5 rounded-full bg-transparent border border-transparent shadow-none text-center lg:text-left focus:outline-none select-none [-webkit-tap-highlight-color:transparent] transition-all duration-200 ${
                    isDragging ? 'cursor-grabbing' : 'cursor-pointer'
                  } ${isPressed && !isDragging ? 'scale-[0.97]' : 'scale-100'}`}
                >
                  {/* Subtle Press Tint for Inactive Tabs */}
                  {!isSelected && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 rounded-full transition-opacity duration-200 bg-[#fcf8f3]/45 ${
                        isPressed ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  )}

                  <span
                    className={`relative z-10 flex items-center justify-center shrink-0 transition-colors duration-200 ${
                      isSelected
                        ? 'text-[#92400e]'
                        : 'text-[#7d5f47] group-hover:text-[#2d1c10]'
                    }`}
                  >
                    <NodeIcon className="w-[18px] h-[18px] lg:w-4 lg:h-4" />
                  </span>

                  {/* Compact 1-word label on mobile & tablet (<960px) */}
                  <span
                    className={`relative z-10 lg:hidden text-[10px] min-[390px]:text-[11px] leading-tight mt-0.5 max-w-full truncate transition-colors ${
                      isSelected
                        ? 'font-semibold text-[#2d1c10]'
                        : 'font-medium text-[#7d5f47] group-hover:text-[#2d1c10]'
                    }`}
                  >
                    {node.mobileLabel}
                  </span>

                  {/* Full title + monospace sublabel on desktop (960px+) */}
                  <div className="relative z-10 hidden lg:block min-w-0 flex-1">
                    <div className={`flex items-center gap-1 lg:text-[11px] xl:text-xs leading-tight transition-colors ${isSelected ? 'font-semibold text-[#2d1c10]' : 'font-medium text-[#6b4c35] group-hover:text-[#2d1c10]'}`}>
                      <span className={`font-mono text-[9px] ${isSelected ? 'text-[#92400e]' : 'text-[#8c6b51]'}`}>
                        {idx + 1}.
                      </span>
                      <span className="truncate">{node.label}</span>
                    </div>
                    <div className={`lg:text-[9px] xl:text-[10px] leading-tight font-mono mt-0.5 truncate transition-colors ${isSelected ? 'text-[#92400e] font-medium' : 'text-[#8c6b51]'}`}>
                      {node.sub}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Node Details Panel (Flush Bottom Half of Single Box) */}
      <div className="relative z-10 p-4 min-[520px]:p-5 xl:p-6 bg-white transition-colors">
        <div
          key={activeNode.id}
          style={{ animation: 'fade-node-in 0.25s ease-out' }}
          className="space-y-5"
        >
          <div className="flex flex-wrap lg:flex-nowrap lg:flex-row items-center lg:items-start justify-between gap-x-2.5 gap-y-2 sm:gap-x-3.5 lg:gap-4 w-full">
            <div className="max-lg:contents lg:flex lg:items-center lg:gap-3.5 lg:flex-1 lg:min-w-0">
              <div className="p-2 min-[520px]:p-2.5 bg-amber-100/80 rounded-xl text-amber-800 shrink-0 max-lg:order-1">
                <ActiveIcon className="w-5 h-5" />
              </div>
              <div className="max-lg:contents lg:flex-1 lg:min-w-0">
                <h4 className="max-lg:order-2 max-lg:flex-1 max-lg:min-w-0 text-sm sm:text-[15px] font-bold text-[#2d1c10] leading-snug">{activeNode.details.title}</h4>
                <p className="max-lg:order-4 max-lg:basis-full text-xs text-[#6b4c35] lg:mt-1 w-full leading-relaxed text-justify">{activeNode.details.description}</p>
              </div>
            </div>

            <span className="max-lg:order-3 inline-flex items-center px-2.5 sm:px-3 py-1 rounded-full bg-amber-100/80 text-amber-900 font-mono text-[10.5px] sm:text-[11px] font-medium shrink-0 self-center lg:self-start">
              {activeNode.id}
            </span>
          </div>

          {/* Technical Specs Cards */}
          <div className="grid grid-cols-1 min-[480px]:max-lg:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 text-xs">
            {Object.entries(activeNode.details)
              .filter(([k]) => k !== 'title' && k !== 'description')
              .map(([key, val], idx) => (
                <div
                  key={idx}
                  className="px-4 py-3.5 rounded-xl bg-[#f8f3ec] space-y-1.5"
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
