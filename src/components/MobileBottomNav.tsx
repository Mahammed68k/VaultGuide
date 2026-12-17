import React from 'react';
import { Home, Terminal, Cloud, ShieldCheck, Info } from 'lucide-react';
import { ActiveTab } from '../types';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  onboardingEngine: 'sftp' | 'nextcloud';
  isTermsOpen: boolean;
  onSelectTab: (tab: ActiveTab) => void;
  onSelectOnboarding: (engine: 'sftp' | 'nextcloud') => void;
  onOpenTerms: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onboardingEngine,
  isTermsOpen,
  onSelectTab,
  onSelectOnboarding,
  onOpenTerms
}) => {
  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      isActive: !isTermsOpen && activeTab === 'overview',
      onClick: () => onSelectTab('overview')
    },
    {
      id: 'sftp',
      label: 'SFTP',
      icon: Terminal,
      isActive: !isTermsOpen && activeTab === 'onboarding' && onboardingEngine === 'sftp',
      onClick: () => onSelectOnboarding('sftp')
    },
    {
      id: 'nextcloud',
      label: 'Nextcloud',
      icon: Cloud,
      isActive: !isTermsOpen && activeTab === 'onboarding' && onboardingEngine === 'nextcloud',
      onClick: () => onSelectOnboarding('nextcloud')
    },
    {
      id: 'recovery',
      label: 'Recovery',
      icon: ShieldCheck,
      isActive: !isTermsOpen && activeTab === 'backup',
      onClick: () => onSelectTab('backup')
    },
    {
      id: 'about',
      label: 'About',
      icon: Info,
      isActive: activeTab === 'about' || isTermsOpen,
      onClick: () => onSelectTab('about')
    }
  ];

  return (
    <nav
      aria-label="Mobile and Tablet Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-[60] bg-[#fcf8f3]/95 backdrop-blur-md border-t border-[#dfcebd] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_18px_rgba(45,28,16,0.08)]"
    >
      <div className="max-w-xl mx-auto grid grid-cols-5 items-center gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={item.isActive ? 'page' : undefined}
              className="group flex flex-col items-center justify-center py-1 px-1 bg-transparent border-0 shadow-none cursor-pointer focus:outline-none select-none active:scale-95 transition-transform"
            >
              <span
                className={`w-13 h-7 rounded-full flex items-center justify-center transition-colors duration-200 ${
                  item.isActive
                    ? 'bg-amber-200/80 text-[#2d1c10]'
                    : 'bg-transparent text-[#7d5b3f] group-hover:text-[#2d1c10]'
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <span
                className={`text-[11px] leading-tight mt-1 transition-colors ${
                  item.isActive
                    ? 'font-bold text-[#2d1c10]'
                    : 'font-medium text-[#7d5b3f]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
