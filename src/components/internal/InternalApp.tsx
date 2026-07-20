import React, { useState } from 'react';
import { type User } from '../../services/db';
import { TopNavBar } from './TopNavBar';
import { Workspace } from './workspace/Workspace';
import { Analytics } from './analytics/Analytics';
import { Admin } from './admin/Admin';

interface InternalAppProps {
  currentUser: User;
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onLogout?: () => void;
}

export const InternalApp: React.FC<InternalAppProps> = ({ currentUser, onToast, onLogout }) => {
  const [globalArea, setGlobalArea] = useState<'workspace' | 'analytics' | 'admin'>('workspace');

  const renderContent = () => {
    switch (globalArea) {
      case 'workspace':
        return <Workspace currentUser={currentUser} onToast={onToast} />;
      case 'analytics':
        return <Analytics currentUser={currentUser} onToast={onToast} />;
      case 'admin':
        return <Admin currentUser={currentUser} onToast={onToast} />;
      default:
        return <Workspace currentUser={currentUser} onToast={onToast} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', height: '100%' }}>
      {/* Show TopNavBar for Recruiter, Admin, or Interviewer roles */}
      {(currentUser.role === 'Recruiter' || currentUser.role === 'Admin' || currentUser.role === 'Interviewer') && (
        <TopNavBar 
          currentUser={currentUser} 
          onLogout={onLogout} 
          globalArea={globalArea} 
          onAreaChange={setGlobalArea} 
          onToast={onToast}
        />
      )}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', minHeight: 0 }}>
        {renderContent()}
      </div>
    </div>
  );
};
