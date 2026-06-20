import React from 'react';

const DashboardStats = ({ stats }) => {
  const cardsData = [
    {
      id: 'stat-total-tasks',
      title: 'Total Tasks',
      value: stats?.cards?.total ?? 0,
      icon: 'bi-list-task',
      color: 'primary',
      desc: 'Overall created tasks'
    },
    {
      id: 'stat-pending-tasks',
      title: 'Pending / Open',
      value: stats?.cards?.pending ?? 0,
      icon: 'bi-clock-history',
      color: 'warning',
      desc: 'Pending & In Progress'
    },
    {
      id: 'stat-completed-tasks',
      title: 'Completed',
      value: stats?.cards?.completed ?? 0,
      icon: 'bi-check-circle',
      color: 'success',
      desc: 'Finished assignments'
    },
    {
      id: 'stat-overdue-tasks',
      title: 'Overdue Tasks',
      value: stats?.cards?.overdue ?? 0,
      icon: 'bi-exclamation-triangle-fill',
      color: 'danger',
      desc: 'Require immediate action',
      isOverdue: (stats?.cards?.overdue ?? 0) > 0
    }
  ];

  return (
    <div className="row g-4 mb-4">
      {cardsData.map((card, index) => (
        <div key={card.id} className={`col-12 col-sm-6 col-lg-3 stat-card-${index}`}>
          <div className={`glass-card p-4 h-100 ${card.isOverdue ? 'overdue-border overdue-glow' : ''}`} id={card.id}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="text-secondary fw-semibold">{card.title}</span>
              <div className={`rounded-3 p-2 bg-opacity-10 bg-${card.color} text-${card.color}`}>
                <i className={`bi ${card.icon} fs-4`}></i>
              </div>
            </div>
            <h2 className="display-6 fw-bold mb-1">{card.value}</h2>
            <p className="text-muted small mb-0">{card.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardStats;
