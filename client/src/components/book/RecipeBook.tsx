import { ReactNode } from 'react';
import './RecipeBook.css';

interface RecipeBookProps {
  children: ReactNode;
  className?: string;
}

export function RecipeBook({ children, className = '' }: RecipeBookProps) {
  return (
    <div className={`recipe-book ${className}`}>
      <div className="recipe-book-inner">
        {children}
      </div>
    </div>
  );
}
