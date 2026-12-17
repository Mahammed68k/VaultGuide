import React from 'react';
import { Home, Terminal, Cloud, ShieldCheck, Info, FileQuestion, ArrowLeft } from 'lucide-react';
import { ActiveTab } from '../types';

interface NotFoundViewProps {
  pathname: string;
  onSelectTab: (tab: ActiveTab) => void;
  onSelectOnboarding: (engine: 'sftp' | 'nextcloud') => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({
  pathname,
  onSelectTab,
  onSelectOnboarding
}) => {
  return (
    <div className="max-w-2xl mx-auto py-10 sm:py-16 text-center text-[#2d1c10]">
      <div className="p-6 sm:p-10 bg-[#f5ece1]/75 rounded-2xl border border-[#dfcebd] shadow-xs space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-amber-100 border border-amber-300/80 text-amber-800 flex items-center justify-center mx-auto shadow-2xs">
          <FileQuestion className="w-7 h-7" />
        </div>

        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#dfcebd] text-[11px] font-mono font-bold text-amber-900">
            <span>404 · Page Not Found</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#2d1c10]">
            This route does not exist
          </h1>
          <p className="text-sm text-[#6b4c35] max-w-md mx-auto leading-relaxed">
            No page was found at{' '}
            <code className="px-1.5 py-0.5 rounded bg-amber-100/80 border border-amber-300/50 text-amber-900 font-mono text-xs break-all">
              {pathname}
            </code>
            . Check the address or jump directly to one of the VaultGuide sections below.
          </p>
        </div>

        <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => onSelectTab('overview')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-amber-700 hover:bg-amber-800 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('about')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#fcf8f3] border border-[#dfcebd] text-[#2d1c10] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <Info className="w-4 h-4 text-amber-800" />
            <span>About VaultGuide</span>
          </button>
        </div>

        <div className="pt-4 border-t border-[#e5d5c3]">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#7d5b3f] mb-3">
            Available Sections
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <button
              type="button"
              onClick={() => onSelectTab('overview')}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-amber-50 border border-[#dfcebd] font-semibold text-[#2d1c10] transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-amber-800 shrink-0" />
              <span>Overview</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectOnboarding('sftp')}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-amber-50 border border-[#dfcebd] font-semibold text-[#2d1c10] transition-colors cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5 text-amber-800 shrink-0" />
              <span>Direct SFTP</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectOnboarding('nextcloud')}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-amber-50 border border-[#dfcebd] font-semibold text-[#2d1c10] transition-colors cursor-pointer"
            >
              <Cloud className="w-3.5 h-3.5 text-amber-800 shrink-0" />
              <span>Nextcloud</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('backup')}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-amber-50 border border-[#dfcebd] font-semibold text-[#2d1c10] transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-800 shrink-0" />
              <span>Recovery</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
