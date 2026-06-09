import React from 'react';

interface ProgressBarProps {
  value: number;
  max: number;
  height?: number;
  showLabel?: boolean;
  label?: string;
  color?: 'success' | 'warning' | 'danger' | 'primary';
  animated?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max,
  height = 8,
  showLabel = true,
  label,
  color,
  animated = true,
}) => {
  const percentage = max > 0 ? Math.min((value / max) * 100, 100) : 0;

  const getColorClass = () => {
    if (color) {
      const colorMap = {
        success: 'bg-success-500',
        warning: 'bg-warning-500',
        danger: 'bg-danger-500',
        primary: 'bg-primary-600',
      };
      return colorMap[color];
    }
    if (percentage >= 100) return 'bg-danger-500';
    if (percentage >= 80) return 'bg-warning-500';
    return 'bg-success-500';
  };

  const getPulseClass = () => {
    if (percentage >= 100) return 'animate-pulse-orange';
    if (percentage >= 80) return '';
    return '';
  };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm text-slate-600">{label || '进度'}</span>
          <span className={`text-sm font-mono font-medium ${
            percentage >= 100 ? 'text-danger-500' : percentage >= 80 ? 'text-warning-500' : 'text-success-500'
          }`}>
            {percentage.toFixed(1)}%
          </span>
        </div>
      )}
      <div 
        className="w-full bg-slate-200 rounded-full overflow-hidden"
        style={{ height }}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${getColorClass()} ${getPulseClass()}`}
          style={{ 
            width: `${percentage}%`,
            animation: animated ? undefined : 'none',
          }}
        />
      </div>
    </div>
  );
};
