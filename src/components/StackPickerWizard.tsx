import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Container,
  Cpu,
  FolderOpen,
  Globe,
  HardDrive,
  RotateCcw,
  Smartphone,
  X,
  Zap,
} from 'lucide-react';

export type StackChoice = 'sftp' | 'nextcloud';

interface StackPickerOption {
  id: string;
  value: StackChoice;
  title: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
}

interface StackPickerQuestion {
  id: 'priority' | 'browse' | 'docker';
  prompt: string;
  options: [StackPickerOption, StackPickerOption];
}

const QUESTIONS: StackPickerQuestion[] = [
  {
    id: 'priority',
    prompt: 'What matters most for your files?',
    options: [
      {
        id: 'drives',
        value: 'sftp',
        title: 'Direct C:\\ or D:\\ drive access',
        subtitle: 'Browse existing Windows folders directly with zero duplication.',
        icon: HardDrive,
      },
      {
        id: 'photos',
        value: 'nextcloud',
        title: 'Auto photo backup & gallery',
        subtitle: 'Timeline gallery with automatic mobile uploads.',
        icon: Smartphone,
      },
    ],
  },
  {
    id: 'browse',
    prompt: 'How do you prefer to browse?',
    options: [
      {
        id: 'explorer',
        value: 'sftp',
        title: 'Lightweight file manager (CX Explorer)',
        subtitle: 'Fast folder tree for quick uploads, downloads, and streaming.',
        icon: FolderOpen,
      },
      {
        id: 'browser',
        value: 'nextcloud',
        title: 'Web dashboard & mobile app',
        subtitle: 'Web dashboard, media previews, and dedicated mobile app.',
        icon: Globe,
      },
    ],
  },
  {
    id: 'docker',
    prompt: 'What kind of setup do you prefer?',
    options: [
      {
        id: 'docker-no',
        value: 'sftp',
        title: 'Ultra-light setup (~15 MB)',
        subtitle: 'Tiny FileZilla Server setup with minimal RAM usage.',
        icon: Cpu,
      },
      {
        id: 'docker-yes',
        value: 'nextcloud',
        title: 'Full-featured cloud (Docker)',
        subtitle: 'Great for running full Nextcloud AIO services and addons.',
        icon: Container,
      },
    ],
  },
];

interface StackPickerWizardProps {
  onSelectStack: (engine: StackChoice) => void;
  onClose?: () => void;
  compact?: boolean;
}

export const StackPickerWizard: React.FC<StackPickerWizardProps> = ({
  onSelectStack,
  onClose,
  compact = false,
}) => {
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Partial<Record<StackPickerQuestion['id'], StackChoice>>>({});

  const isComplete = stepIndex >= QUESTIONS.length;
  const currentQuestion = !isComplete ? QUESTIONS[stepIndex] : null;

  const progressPercent = isComplete
    ? 100
    : Math.round(((stepIndex + 1) / QUESTIONS.length) * 100);

  const sftpCount = Object.values(answers).filter((v) => v === 'sftp').length;
  const recommended: StackChoice =
    answers.docker === 'sftp' || sftpCount >= 2 ? 'sftp' : 'nextcloud';

  const reason =
    recommended === 'sftp'
      ? 'Fast, lightweight FileZilla Server + Tailscale setup with direct raw disk speed, 4K streaming (~15 MB RAM), zero indexing lag, and 0 open router ports.'
      : 'Full Google Photos & Drive replacement via Docker AIO + Tailscale HTTPS with auto 5G camera backup, Memories gallery, and 3-2-1 BorgBackup on D:\\PersonalCloud.';

  const handleChoose = (questionId: StackPickerQuestion['id'], value: StackChoice) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setStepIndex((prev) => Math.min(prev + 1, QUESTIONS.length));
  };

  const handleBack = () => {
    setStepIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleReset = () => {
    setAnswers({});
    setStepIndex(0);
  };

  return (
    <section aria-label="Which Stack Should I Pick?">
      <div
        className={
          compact
            ? 'space-y-3'
            : 'rounded-2xl border border-[#dfcebd] bg-white p-4 sm:p-6 shadow-xs space-y-4'
        }
      >
        {/* Header + Progress Bar (only while answering questions) */}
        {!isComplete && (
          <>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-amber-100 to-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                    <Compass className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <h2 className="text-sm sm:text-base font-bold tracking-tight text-[#2d1c10] leading-snug truncate">
                    Which Stack Should I Pick?
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono font-semibold text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full whitespace-nowrap">
                    {`${stepIndex + 1} / ${QUESTIONS.length}`}
                  </span>
                  {stepIndex > 0 && (
                    <button
                      type="button"
                      onClick={handleReset}
                      aria-label="Start Over"
                      title="Start Over"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#6b4c35] hover:text-[#2d1c10] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {!compact && <span>Start Over</span>}
                    </button>
                  )}
                  {onClose && (
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close stack picker"
                      className="w-7 h-7 rounded-lg border border-[#dfcebd] bg-[#faf6f1] hover:bg-[#f5ece1] text-[#6b4c35] hover:text-[#2d1c10] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              <p className="w-full text-[11px] sm:text-xs text-[#6b4c35] leading-relaxed">
                Match the right self-hosted setup for your PC.
              </p>
            </div>

            <div className="w-full h-1.5 rounded-full bg-[#f5ece1] overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-500 transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </>
        )}

        {/* Question View */}
        {currentQuestion && (
          <div className="space-y-3.5 pt-0.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold text-[#2d1c10]">
                {currentQuestion.prompt}
              </h3>
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#6b4c35] hover:text-[#2d1c10] px-2 py-1 rounded-lg hover:bg-[#f5ece1] transition-colors cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
              )}
            </div>

            <div className={compact ? 'grid grid-cols-1 gap-2' : 'grid grid-cols-1 sm:grid-cols-2 gap-3'}>
              {currentQuestion.options.map((option) => {
                const Icon = option.icon;
                const isSelected = answers[currentQuestion.id] === option.value;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleChoose(currentQuestion.id, option.value)}
                    className={`group w-full text-left transition-all duration-150 cursor-pointer flex items-center gap-3 border ${
                      compact ? 'p-3 rounded-[20px]' : 'p-3.5 rounded-xl'
                    } ${
                      isSelected
                        ? 'bg-gradient-to-r from-amber-100/95 to-amber-50/90 border-amber-400 shadow-[0_4px_14px_rgba(180,83,9,0.14)]'
                        : 'bg-[#ffffff]/75 hover:bg-[#ffffff] border-[#e6d7c7] hover:border-amber-300 shadow-[0_2px_8px_rgba(45,28,16,0.04)]'
                    }`}
                  >
                    <div
                      className={`flex items-center justify-center shrink-0 transition-colors ${
                        compact ? 'w-10 h-10 rounded-2xl' : 'w-9 h-9 rounded-lg'
                      } ${
                        isSelected
                          ? 'bg-amber-600 text-[#ffffff]'
                          : 'bg-gradient-to-br from-amber-100 to-amber-50 text-amber-800 group-hover:bg-amber-500 group-hover:text-[#ffffff]'
                      }`}
                    >
                      <Icon className={compact ? 'w-5 h-5' : 'w-4 h-4'} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#2d1c10] leading-snug">
                          {option.title}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#9e7f67] group-hover:text-amber-800 group-hover:translate-x-0.5 transition-all shrink-0" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Result Card */}
        {isComplete && (
          <div
            className={
              compact
                ? 'px-1.5 pt-0.5 pb-1 flex flex-col gap-3.5'
                : 'rounded-xl border border-amber-300 bg-gradient-to-br from-amber-50/90 to-[#faf6f1] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4'
            }
          >
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-amber-900">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Recommended for you</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Start Over"
                    title="Start Over"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6b4c35] hover:text-[#2d1c10] px-2 py-0.5 rounded-lg hover:bg-[#ffffff]/55 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Redo</span>
                  </button>
                  {onClose && (
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close stack picker"
                      className="w-6 h-6 rounded-lg border border-[#dfcebd] bg-[#faf6f1] hover:bg-[#f5ece1] text-[#6b4c35] hover:text-[#2d1c10] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center flex-wrap gap-2">
                <h3 className="text-lg font-bold text-[#2d1c10] leading-tight">
                  {recommended === 'sftp' ? 'Direct SFTP' : 'Nextcloud AIO'}
                </h3>
                <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-amber-900 bg-amber-100/90 border border-amber-300/80 px-2 py-0.5 rounded-full leading-none">
                  <Zap className="w-3 h-3 text-amber-700" />
                  {recommended === 'sftp' ? '~15 MB' : 'Photos · Web UI'}
                </span>
              </div>
              <p className="text-xs text-[#6b4c35] leading-relaxed">
                {reason}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectStack(recommended)}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[#ffffff] text-xs font-bold transition-all cursor-pointer group ${
                compact
                  ? 'w-full rounded-[16px] bg-gradient-to-b from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 shadow-[0_6px_16px_rgba(180,83,9,0.22)]'
                  : 'w-full sm:w-auto rounded-lg bg-[#2d1c10] hover:bg-[#3f2818] text-xs sm:text-sm shrink-0 shadow-xs'
              }`}
            >
              <span>
                Start {recommended === 'sftp' ? 'Direct SFTP' : 'Nextcloud AIO'} Setup
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
