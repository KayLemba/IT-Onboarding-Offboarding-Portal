import CaseListView from '../components/CaseListView';

export default function OffboardingPage({ cases, onCreateCase, onToggle, onSignature, onUpdate, onDelete }) {
  const list = cases.filter((c) => c.type === 'offboarding');
  return (
    <CaseListView
      title="Offboarding Cases"
      subtitle={`${list.length} total case${list.length !== 1 ? 's' : ''}`}
      type="offboarding"
      cases={list}
      onCreateCase={onCreateCase}
      onToggle={onToggle}
      onSignature={onSignature}
      onUpdate={onUpdate}
      onDelete={onDelete}
    />
  );
}
