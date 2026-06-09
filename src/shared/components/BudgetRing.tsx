import React from 'react';
import { formatCurrency } from '../utils/calculator';

interface BudgetRingProps {
  spent: number;
  total: number;
  size?: number;
  strokeWidth?: number;
  showLabels?: boolean;
}

export const BudgetRing: React.FC<BudgetRingProps> = ({
  spent,
  total,
  size = 160,
  strokeWidth = 12,
  showLabels = true,
}) => {
  const percentage = total > 0 ? Math.min((spent / total) * 100, 100) : 0;
  const remaining = total - spent;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  const getColor = () => {
    if (percentage >= 100) return '#E74C3C';
    if (percentage >= 80) return '#F39C12';
    return '#27AE60';
  };

  const color = getColor();

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
          style={{
            filter: percentage >= 80 ? `drop-shadow(0 0 8px ${color}40)` : 'none',
          }}
        />
      </svg>
      {showLabels && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold font-mono" style={{ color }}>
            {Math.round(percentage)}%
          </span>
          <span className="text-xs text-slate-500 mt-1">已使用</span>
          {remaining >= 0 ? (
            <span className="text-xs font-medium text-slate-600">
              剩余 {formatCurrency(remaining)}
            </span>
          ) : (
            <span className="text-xs font-medium text-danger-500 animate-flash-red">
              超支 {formatCurrency(Math.abs(remaining))}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
