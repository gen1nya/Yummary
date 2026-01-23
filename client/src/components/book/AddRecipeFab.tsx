import './AddRecipeFab.css';

interface AddRecipeFabProps {
  onClick: () => void;
  label?: string;
}

export function AddRecipeFab({ onClick, label }: AddRecipeFabProps) {
  return (
    <button className="add-recipe-fab" onClick={onClick} aria-label={label || 'Add recipe'}>
      <span className="fab-icon">+</span>
      {label && <span className="fab-label">{label}</span>}
    </button>
  );
}
