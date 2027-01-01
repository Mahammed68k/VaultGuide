import React from 'react';
import { Home, Info, Lock, Scale, ShieldCheck, Star } from 'lucide-react';
import { ActiveTab } from '../types';

export type LinksPolicyTab = 'terms' | 'privacy' | 'security';

interface AboutLinksCardProps {
  onSelectTab: (tab: ActiveTab) => void;
  onOpenTerms?: (tab: LinksPolicyTab) => void;
  activeItem?: 'home' | 'about';
}

export const AboutLinksCard: React.FC<AboutLinksCardProps> = ({
  onSelectTab,
  onOpenTerms,
  activeItem,
}) => {
  return (
    <div className="pt-2">
      <div className="p-6 sm:p-7 bg-[#f5ece1] rounded-2xl border border-[#dfcebd] text-center space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs sm:text-sm font-medium text-[#543924]">
          <button
            type="button"
            onClick={() => {
              if (activeItem === 'home') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                onSelectTab('overview');
              }
            }}
            className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeItem === 'home' ? 'text-[#2d1c10] font-semibold' : 'hover:text-[#2d1c10]'
            }`}
          >
            <Home className="w-3.5 h-3.5 text-amber-800" />
            <span>Home</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (activeItem === 'about') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                onSelectTab('about');
              }
            }}
            className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeItem === 'about' ? 'text-[#2d1c10] font-semibold' : 'hover:text-[#2d1c10]'
            }`}
          >
            <Info className="w-3.5 h-3.5 text-amber-800" />
            <span>About</span>
          </button>
          <a
            href="https://github.com/Mahammed68k/VaultGuide"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-[#2d1c10] transition-colors"
          >
            <Star className="w-3.5 h-3.5 text-amber-800" />
            <span>GitHub</span>
          </a>
          {onOpenTerms && (
            <>
              <button
                type="button"
                onClick={() => onOpenTerms('privacy')}
                className="inline-flex items-center gap-1.5 hover:text-[#2d1c10] transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-800" />
                <span>Privacy Policy</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenTerms('terms')}
                className="inline-flex items-center gap-1.5 hover:text-[#2d1c10] transition-colors cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5 text-amber-800" />
                <span>Terms</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenTerms('security')}
                className="inline-flex items-center gap-1.5 hover:text-[#2d1c10] transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-amber-800" />
                <span>Security</span>
              </button>
            </>
          )}
        </div>

        <p className="text-xs text-[#7d5b3f] leading-relaxed">
          © 2026 VaultGuide Project · Open-source self-hosted private cloud guide.
        </p>
      </div>
    </div>
  );
};
