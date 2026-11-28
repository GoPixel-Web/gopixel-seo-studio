import React from 'react';
import { ShieldCheck, AlertTriangle, AlertCircle } from 'lucide-react';

interface ScoreGaugeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  score,
  size = 'md',
  showLabel = true,
  className = '',
}) => {
  // Dimensions
  const dim = size === 'sm' ? 44 : size === 'lg' ? 96 : 64;
  const strokeWidth = size === 'sm' ? 4 : size === 'lg' ? 7 : 5.5;
  const radius = (dim - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Rank Math color tiers:
  // 0 - 50: Red
  // 51 - 79: Orange / Amber
  // 80 - 100: Emerald / Green
  let colorClass = 'text-emerald-500';
  let strokeColor = '#10b981';
  let bgColorClass = 'bg-emerald-500/10 border-emerald-500/30';
  let statusText = 'Great';
  let Icon = ShieldCheck;

  if (score < 50) {
    colorClass = 'text-rose-500';
    strokeColor = '#f43f5e';
    bgColorClass = 'bg-rose-500/10 border-rose-500/30';
    statusText = 'Needs Work';
    Icon = AlertCircle;
  } else if (score < 80) {
    colorClass = 'text-amber-500';
    strokeColor = '#f59e0b';
    bgColorClass = 'bg-amber-500/10 border-amber-500/30';
    statusText = 'Fair';
    Icon = AlertTriangle;
  }

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div className="relative flex items-center justify-center" style={{ width: dim, height: dim }}>
        <svg className="transform -rotate-90" width={dim} height={dim}>
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-800"
            fill="transparent"
          />
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
            fill="transparent"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span
            className={`font-bold tracking-tight ${colorClass} ${
              size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-2xl' : 'text-base'
            }`}
          >
            {score}
          </span>
          {size === 'lg' && (
            <span className="text-[10px] text-slate-400 font-medium -mt-1">/100</span>
          )}
        </div>
      </div>

      {showLabel && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-200">SEO Score</span>
            <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium border ${bgColorClass} ${colorClass}`}>
              <Icon className="w-2.5 h-2.5" />
              {statusText}
            </span>
          </div>
          <span className="text-[11px] text-slate-400">
            {score >= 80 ? 'Ready to publish' : score >= 50 ? 'Optimization recommended' : 'Critical fixes needed'}
          </span>
        </div>
      )}
    </div>
  );
};
