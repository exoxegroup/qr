import React from 'react';
import { AppView } from '../types';
import { ShieldCheckIcon, UserPlusIcon, ListChecksIcon } from './icons';

interface BottomNavProps {
  activeView: AppView;
  onNavChange: (view: AppView) => void;
}

const NavItem: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => {
  const activeClasses = 'text-cyan-400 border-cyan-400';
  const inactiveClasses = 'text-gray-400 border-transparent hover:text-white';
  
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex flex-col items-center justify-center p-2 border-t-2 transition-colors duration-200 ${isActive ? activeClasses : inactiveClasses}`}
    >
      {icon}
      <span className="text-xs mt-1">{label}</span>
    </button>
  );
};

const BottomNav: React.FC<BottomNavProps> = ({ activeView, onNavChange }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-gray-800 flex shadow-lg">
      <NavItem
        label="Enroll"
        icon={<UserPlusIcon size={24} />}
        isActive={activeView === AppView.ENROLL}
        onClick={() => onNavChange(AppView.ENROLL)}
      />
      <NavItem
        label="Verify"
        icon={<ShieldCheckIcon size={24} />}
        isActive={activeView === AppView.VERIFY}
        onClick={() => onNavChange(AppView.VERIFY)}
      />
      <NavItem
        label="Records"
        icon={<ListChecksIcon size={24} />}
        isActive={activeView === AppView.RECORDS}
        onClick={() => onNavChange(AppView.RECORDS)}
      />
    </nav>
  );
};

export default BottomNav;