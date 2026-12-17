import React from 'react';
import { Star } from 'lucide-react';

interface FooterProps {
  onOpenTerms: (tab?: 'terms' | 'privacy' | 'security') => void;
  onOpenAbout?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ 
  onOpenTerms,
  onOpenAbout
}) => {
  return (
    <footer className="hidden lg:block w-full border-t border-slate-800/80 bg-slate-950/70 backdrop-blur-md transition-colors">
      <div className="w-full max-w-none px-4 sm:px-6 lg:px-8 xl:px-12 py-6 text-xs text-slate-500">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span>© 2026 VaultGuide Project · All Rights Reserved</span>
          </div>

          <div className="flex items-center gap-4">
            {onOpenAbout && (
              <>
                <button
                  onClick={onOpenAbout}
                  className="hover:text-slate-300 transition-colors cursor-pointer"
                >
                  About
                </button>
                <span aria-hidden="true">·</span>
              </>
            )}
            <a
              href="https://github.com/Mahammed68k/VaultGuide"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-slate-300 transition-colors cursor-pointer"
            >
              <Star className="w-3.5 h-3.5 text-amber-600" />
              <span>Star on GitHub</span>
            </a>
            <span aria-hidden="true">·</span>
            <button
              onClick={() => onOpenTerms('terms')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Terms
            </button>
            <span aria-hidden="true">·</span>
            <button
              onClick={() => onOpenTerms('privacy')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <span aria-hidden="true">·</span>
            <button
              onClick={() => onOpenTerms('security')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Security
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
