import React from 'react';
import Icon from '../../../components/AppIcon';

const IntegrationHealthDashboard = ({ integrations }) => {
  const calculateMetrics = () => {
    const total = integrations?.length;
    const healthy = integrations?.filter(i => i?.health === 'healthy')?.length;
    const warning = integrations?.filter(i => i?.health === 'warning')?.length;
    const error = integrations?.filter(i => i?.health === 'error')?.length;
    const totalEvents = integrations?.reduce((sum, i) => sum + (i?.eventsProcessed || 0), 0);
    const avgUptime = integrations?.reduce((sum, i) => sum + (i?.uptime || 0), 0) / total;

    return { total, healthy, warning, error, totalEvents, avgUptime };
  };

  const metrics = calculateMetrics();

  const statCards = [
    {
      title: 'Total Integrations',
      value: metrics?.total,
      icon: 'Plug',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      change: 'Active connections'
    },
    {
      title: 'Healthy Status',
      value: metrics?.healthy,
      icon: 'CheckCircle',
      color: 'text-success',
      bgColor: 'bg-success/10',
      change: `${Math.round((metrics?.healthy / metrics?.total) * 100)}% operational`
    },
    {
      title: 'Events Processed',
      value: metrics?.totalEvents?.toLocaleString(),
      icon: 'Activity',
      color: 'text-accent',
      bgColor: 'bg-accent/10',
      change: 'Last 24 hours'
    },
    {
      title: 'Average Uptime',
      value: `${metrics?.avgUptime?.toFixed(1)}%`,
      icon: 'TrendingUp',
      color: 'text-success',
      bgColor: 'bg-success/10',
      change: 'System reliability'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statCards?.map((stat, index) => (
        <div
          key={index}
          className="bg-card rounded-lg border border-border p-6 shadow-subtle hover:shadow-moderate transition-smooth"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{stat?.title}</p>
              <p className="text-2xl font-bold text-card-foreground mt-2">{stat?.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat?.change}</p>
            </div>
            <div className={`p-3 rounded-lg ${stat?.bgColor}`}>
              <Icon name={stat?.icon} size={24} className={stat?.color} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default IntegrationHealthDashboard;