import React, { useState } from 'react';
import { type User } from '../../../../services/db';
import { DebriefOverview } from './DebriefOverview';
import { DebriefDetails } from './DebriefDetails';

interface InterviewDebriefsProps {
  currentUser: User;
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const InterviewDebriefs: React.FC<InterviewDebriefsProps> = ({ currentUser, onToast }) => {
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);

  if (selectedCandidateId) {
    return (
      <DebriefDetails
        candidateId={selectedCandidateId}
        currentUser={currentUser}
        onBack={() => setSelectedCandidateId(null)}
        onToast={onToast}
      />
    );
  }

  return <DebriefOverview onSelect={setSelectedCandidateId} />;
};
