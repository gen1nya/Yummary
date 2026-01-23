import { ReactNode } from 'react';
import './CategoryCard.css';

interface CategoryCardProps {
  icon: ReactNode;
  name: string;
  count: number;
  onClick: () => void;
}

export function CategoryCard({ icon, name, count, onClick }: CategoryCardProps) {
  return (
    <button className="category-card" onClick={onClick}>
      <span className="category-card-icon">{icon}</span>
      <span className="category-card-name">{name}</span>
      <span className="category-card-count">{count}</span>
    </button>
  );
}
