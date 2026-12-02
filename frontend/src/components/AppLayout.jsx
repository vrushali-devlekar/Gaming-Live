import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import CommandHeader from './CommandHeader/CommandHeader';
import SettingsModal from './SettingsModal/SettingsModal';

export default function AppLayout() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#050507] text-zinc-100 flex flex-col">
      <CommandHeader onOpenSettings={() => setIsSettingsOpen(true)} />
      <div className="flex-1 flex flex-col">
        <Outlet />
      </div>
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
