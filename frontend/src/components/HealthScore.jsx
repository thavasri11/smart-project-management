import React from 'react';

const HealthScore = ({ health }) => {
  const score = health?.score ?? 100;
  const label = health?.label ?? 'Healthy';
  const className = health?.className ?? 'success';

  // Circular progress calculations
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let scoreColor = '#22c55e'; // Green
  if (className === 'warning') scoreColor = '#f59e0b'; // Yellow
  if (className === 'danger') scoreColor = '#ef4444'; // Red

  return (
    <div className="glass-card p-4 h-100 d-flex flex-column align-items-center justify-content-center text-center" id="health-score-container">
      <h5 className="text-secondary fw-semibold mb-3 align-self-start">Project Health Score</h5>

      <div className="position-relative mb-3 d-flex align-items-center justify-content-center" style={{ width: '130px', height: '130px' }}>
        <svg width="120" height="120" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
          {/* Background circle */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="transparent"
            stroke="rgba(255, 255, 255, 0.05)"
            strokeWidth="10"
          />
          {/* Progress circle */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="transparent"
            stroke={scoreColor}
            strokeWidth="10"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.8s ease-in-out' }}
          />
        </svg>
        <div className="position-absolute d-flex flex-column align-items-center">
          <span className="fs-2 fw-bold brand-font" style={{ color: scoreColor }}>{score}%</span>
          <span className="text-muted small">Score</span>
        </div>
      </div>

      <div className="mt-2">
        <span className={`badge bg-${className} bg-opacity-15 text-${className} px-3 py-2 rounded-pill border border-${className} border-opacity-25 fs-6 fw-bold`}>
          {label}
        </span>
        <p className="text-muted small mt-3 mb-0 px-2">
          {label === 'Healthy' && 'Your project is in great shape! Keep up the good momentum.'}
          {label === 'Attention Needed' && 'Attention needed: Overdue tasks or low progress are affecting overall health.'}
          {label === 'Critical' && 'Critical warning: Highly overdue tasks or very low progress require immediate intervention.'}
        </p>
      </div>
    </div>
  );
};

export default HealthScore;
