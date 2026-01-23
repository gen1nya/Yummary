import { ReactNode } from 'react';
import './BookHeader.css';

interface BookHeaderProps {
  title: string;
  icon?: ReactNode;
  subtitle?: string;
}

export function BookHeader({ title, icon, subtitle }: BookHeaderProps) {
  return (
    <div className="book-header">
      <div className="book-header-decoration left">~~~</div>
      <div className="book-header-content">
        {icon && <span className="book-header-icon">{icon}</span>}
        <h2 className="book-header-title">{title}</h2>
      </div>
      <div className="book-header-decoration right">~~~</div>
      {subtitle && <p className="book-header-subtitle">{subtitle}</p>}
    </div>
  );
}
