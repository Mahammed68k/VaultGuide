import React, { useState, useEffect, useRef } from 'react';
import { Server, Cloud, ChevronRight, ArrowLeft, Compass, X } from 'lucide-react';
import { ActiveTab } from '../types';
import { StackPickerWizard } from './StackPickerWizard';

interface SetupPickerSheetProps {
  isOpen: boolean;
  isIntroActive?: boolean;
  isTermsOpen: boolean;
  activeTab: ActiveTab;
  onboardingEngine: 'sftp' | 'nextcloud';
  onClose: () => void;
  onSelectOnboarding: (engine: 'sftp' | 'nextcloud') => void;
}

export const SetupPickerSheet: React.FC<SetupPickerSheetProps> = ({
  isOpen,
  isIntroActive = false,
  isTermsOpen,
  activeTab,
  onboardingEngine,
  onClose,
  onSelectOnboarding,
}) => {
  const [pickerMode, setPickerMode] = useState<'quick' | 'quiz'>('quick');
  const sheetDragRef = useRef<{ startY: number; startTime: number; pointerId: number } | null>(null);
  const [sheetDragY, setSheetDragY] = useState(0);
  const [isSheetDragging, setIsSheetDragging] = useState(false);

  const resetSheet = () => {
    sheetDragRef.current = null;
    setIsSheetDragging(false);
    setSheetDragY(0);
    setPickerMode('quick');
  };

  const closePicker = () => {
    resetSheet();
    if (isOpen) {
      onClose();
    }
  };

  const handleSelectEngine = (engine: 'sftp' | 'nextcloud') => {
    resetSheet();
    onSelectOnboarding(engine);
  };

  const handleSheetPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    sheetDragRef.current = {
      startY: e.clientY,
      startTime: performance.now(),
      pointerId: e.pointerId,
    };
    setIsSheetDragging(true);
    setSheetDragY(0);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleSheetPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = sheetDragRef.current;
    if (!start || start.pointerId !== e.pointerId) return;
    const dy = Math.max(0, e.clientY - start.startY);
    setSheetDragY(dy);
  };

  const handleSheetPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = sheetDragRef.current;
    if (!start || start.pointerId !== e.pointerId) return;

    const dy = Math.max(0, e.clientY - start.startY);
    const elapsed = Math.max(1, performance.now() - start.startTime);
    const velocity = dy / elapsed;

    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    sheetDragRef.current = null;
    setIsSheetDragging(false);

    if (dy >= 60 || (dy >= 28 && velocity >= 0.35)) {
      closePicker();
    } else {
      setSheetDragY(0);
    }
  };

  useEffect(() => {
    if (!isOpen) {
      resetSheet();
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePicker();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isTermsOpen && isOpen) {
      resetSheet();
      onClose();
    }
  }, [isTermsOpen]);

  if (!isOpen || isIntroActive) return null;

  return (
    <>
      <div
        aria-hidden="true"
        style={
          sheetDragY > 0
            ? { opacity: Math.max(0, 1 - sheetDragY / 220) }
            : undefined
        }
        className={`fixed inset-0 z-[58] bg-[#2d1c10]/18 backdrop-blur-[3px] ${
          isSheetDragging ? 'transition-none' : 'animate-backdrop-fade-in transition-opacity duration-200'
        }`}
      />
      <div
        role="dialog"
        aria-label="Choose Setup Stack"
        style={
          sheetDragY > 0
            ? { transform: `translateY(${sheetDragY}px)` }
            : undefined
        }
        className={`fixed z-[59] left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-full sm:max-w-[360px] lg:max-w-[420px] bottom-[calc(max(0.625rem,env(safe-area-inset-bottom))+4.65rem)] lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 origin-bottom lg:origin-center max-h-[calc(100dvh-6.75rem)] lg:max-h-[calc(100dvh-4rem)] overflow-y-auto rounded-[28px] p-2.5 lg:p-3.5 bg-[#fffaf4]/78 backdrop-blur-md border border-[#ffffff]/80 shadow-[0_18px_44px_rgba(45,28,16,0.16),0_4px_12px_rgba(45,28,16,0.06)] ${
          isSheetDragging ? 'transition-none' : 'animate-sheet-grow-in transition-transform duration-200 ease-out'
        }`}
      >
        {/* Mobile/Tablet Draggable Top Handle Bar */}
        <div
          onPointerDown={handleSheetPointerDown}
          onPointerMove={handleSheetPointerMove}
          onPointerUp={handleSheetPointerEnd}
          onPointerCancel={handleSheetPointerEnd}
          aria-label="Drag down to close"
          className="lg:hidden w-full pt-1.5 pb-1.5 flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing"
        >
          <span className="w-9 h-1 rounded-full bg-[#d6c2ae]" aria-hidden="true" />
        </div>

        {/* Desktop Close Button */}
        <button
          type="button"
          onClick={closePicker}
          aria-label="Close setup picker"
          title="Close"
          className="hidden lg:flex absolute top-3 right-3 z-10 w-8 h-8 rounded-full items-center justify-center text-[#6b4c35] hover:text-[#2d1c10] hover:bg-[#ffffff]/60 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {pickerMode === 'quick' ? (
          <div className="space-y-2 lg:space-y-2.5">
            {/* Subtle Caption */}
            <div className="pb-0.5 lg:pt-1 lg:pb-1 flex justify-center">
              <span className="text-[11px] font-bold tracking-wide uppercase text-[#7d5b3f]">
                Start a Setup Guide
              </span>
            </div>

            {/* Stack Option 1: Direct SFTP */}
            <button
              type="button"
              onClick={() => handleSelectEngine('sftp')}
              className={`group w-full flex items-center gap-3 p-3 rounded-[20px] border text-left transition-all duration-150 cursor-pointer ${
                activeTab === 'onboarding' && onboardingEngine === 'sftp'
                  ? 'bg-gradient-to-r from-amber-100/95 to-amber-50/90 border-amber-400 shadow-[0_4px_14px_rgba(180,83,9,0.14)]'
                  : 'bg-[#ffffff]/75 hover:bg-[#ffffff] border-[#e6d7c7] hover:border-amber-300 shadow-[0_2px_8px_rgba(45,28,16,0.04)]'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                  activeTab === 'onboarding' && onboardingEngine === 'sftp'
                    ? 'bg-amber-600 text-[#ffffff]'
                    : 'bg-gradient-to-br from-amber-100 to-amber-50 text-amber-800 group-hover:bg-amber-500 group-hover:text-[#ffffff]'
                }`}
              >
                <Server className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#2d1c10] leading-tight">
                    Direct SFTP
                  </span>
                  <span className="text-[10px] font-mono font-bold text-amber-900 bg-amber-100/90 border border-amber-300/80 px-1.5 py-0.5 rounded-full leading-none">
                    ~15 MB
                  </span>
                </div>
                <p className="text-[11.5px] text-[#6b4c35] leading-snug mt-0.5 truncate">
                  Direct C:\ &amp; D:\ access worldwide
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#9e7f67] group-hover:text-amber-800 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>

            {/* Stack Option 2: Nextcloud AIO */}
            <button
              type="button"
              onClick={() => handleSelectEngine('nextcloud')}
              className={`group w-full flex items-center gap-3 p-3 rounded-[20px] border text-left transition-all duration-150 cursor-pointer ${
                activeTab === 'onboarding' && onboardingEngine === 'nextcloud'
                  ? 'bg-gradient-to-r from-amber-100/95 to-amber-50/90 border-amber-400 shadow-[0_4px_14px_rgba(180,83,9,0.14)]'
                  : 'bg-[#ffffff]/75 hover:bg-[#ffffff] border-[#e6d7c7] hover:border-amber-300 shadow-[0_2px_8px_rgba(45,28,16,0.04)]'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                  activeTab === 'onboarding' && onboardingEngine === 'nextcloud'
                    ? 'bg-amber-600 text-[#ffffff]'
                    : 'bg-gradient-to-br from-amber-100 to-amber-50 text-amber-800 group-hover:bg-amber-500 group-hover:text-[#ffffff]'
                }`}
              >
                <Cloud className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#2d1c10] leading-tight">
                    Nextcloud AIO
                  </span>
                  <span className="text-[10px] font-mono font-bold text-amber-900 bg-amber-100/90 border border-amber-300/80 px-1.5 py-0.5 rounded-full leading-none">
                    Web UI
                  </span>
                </div>
                <p className="text-[11.5px] text-[#6b4c35] leading-snug mt-0.5 truncate">
                  Auto phone photo backup &amp; gallery
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#9e7f67] group-hover:text-amber-800 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>

            {/* Minimal Helper Switch to 3-Tap Quiz */}
            <button
              type="button"
              onClick={() => setPickerMode('quiz')}
              className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[18px] text-xs font-semibold text-[#6b4c35] hover:text-[#2d1c10] hover:bg-[#f5ece1]/80 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 text-amber-700" />
                <span>Not sure? Help me pick</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-[#9e7f67]" />
            </button>
          </div>
        ) : (
          <div className="p-1.5 space-y-2.5">
            <button
              type="button"
              onClick={() => setPickerMode('quick')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold text-[#6b4c35] hover:text-[#2d1c10] hover:bg-[#ffffff]/55 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to setups</span>
            </button>
            <StackPickerWizard compact onSelectStack={handleSelectEngine} />
          </div>
        )}
      </div>
    </>
  );
};
