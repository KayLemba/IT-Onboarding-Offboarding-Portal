import CaseListView from '../components/CaseListView';

export default function OnboardingPage({ cases, onCreateCase, onToggle, onSignature, onUpdate, onDelete }) {
  const list = cases.filter((c) => c.type === 'onboarding');
  return (
    <CaseListView
      title="Onboarding Cases"
      subtitle={`${list.length} total case${list.length !== 1 ? 's' : ''}`}
      type="onboarding"
      cases={list}
      onCreateCase={onCreateCase}
      onToggle={onToggle}
      onSignature={onSignature}
      onUpdate={onUpdate}
      onDelete={onDelete}
    />
  );
}
