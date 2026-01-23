import { ReactNode } from 'react';
import './CategoryGrid.css';

interface CategoryGridProps {
  children: ReactNode;
}

export function CategoryGrid({ children }: CategoryGridProps) {
  return (
    <div className="category-grid">
      {children}
    </div>
  );
}
