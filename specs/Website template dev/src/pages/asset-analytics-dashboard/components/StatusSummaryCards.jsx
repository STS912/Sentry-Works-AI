import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const StatusSummaryCards = ({ onCardClick }) => {
  const statusData = [
    {
      id: 'governed',
      title: 'Governed Decisions',
      count: 156,
      percentage: 62.4,
      change: '+5.2%',
      changeType: 'increase',
      icon: 'Shield',
      color: 'success',
      tier: 3,
      description: 'Decisions that can be executed with policy gates and ownership',
      trend: [145, 148, 152, 154, 156, 158, 156],
      details: {
        'Policy-Constrained': 98,
        'Human-in-Loop': 42,
        'Reversible': 16
      }
    },
    {
      id: 'ungoverned',
      title: 'Ungoverned Decisions',
      count: 47,
      percentage: 18.8,
      change: '+3.1%',
      changeType: 'increase',
      icon: 'ShieldAlert',
      color: 'error',
      tier: 1,
      description: 'Decisions that can proceed without governance controls',
      trend: [38, 40, 43, 45, 47, 49, 47],
      details: {
        'No Policy': 28,
        'No Owner': 12,
        'No Audit': 7
      }
    },
    {
      id: 'reversible',
      title: 'Reversible Decisions',
      count: 189,
      percentage: 75.6,
      change: '+2.4%',
      changeType: 'increase',
      icon: 'RotateCcw',
      color: 'success',
      tier: 3,
      description: 'Decisions that can be undone or rolled back',
      trend: [175, 178, 182, 185, 189, 192, 189],
      details: {
        'Approve': 78,
        'Modify': 65,
        'Notify': 46
      }
    },
    {
      id: 'irreversible',
      title: 'Irreversible Decisions',
      count: 61,
      percentage: 24.4,
      change: '+1.6%',
      changeType: 'increase',
      icon: 'AlertTriangle',
      color: 'warning',
      tier: 1,
      description: 'Decisions that can cause permanent impact',
      trend: [54, 56, 58, 59, 61, 63, 61],
      details: {
        'Execute': 34,
        'Delete': 18,
        'Transfer': 9
      }
    }
  ];

  const getColorClasses = (color, tier) => {
    const borderWeight = tier === 1 ? 'border-2' : tier === 3 ? 'border' : 'border';
    const shadowWeight = tier === 3 ? 'shadow-sm' : 'shadow-subtle';
    
    switch (color) {
      case 'success':
        return {
          bg: 'bg-success/10',
          text: 'text-success',
          border: `border-success/20 ${borderWeight}`,
          icon: 'text-success',
          shadow: shadowWeight
        };
      case 'warning':
        return {
          bg: 'bg-warning/10',
          text: 'text-warning',
          border: `border-warning/20 ${borderWeight}`,
          icon: 'text-warning',
          shadow: shadowWeight
        };
      case 'error':
        return {
          bg: 'bg-error/10',
          text: 'text-error',
          border: `border-error/20 ${borderWeight}`,
          icon: 'text-error',
          shadow: shadowWeight
        };
      case 'accent':
        return {
          bg: 'bg-accent/10',
          text: 'text-accent',
          border: `border-accent/20 ${borderWeight}`,
          icon: 'text-accent',
          shadow: shadowWeight
        };
      case 'secondary':
        return {
          bg: 'bg-secondary/10',
          text: 'text-secondary',
          border: `border-secondary/20 ${borderWeight}`,
          icon: 'text-secondary',
          shadow: shadowWeight
        };
      default:
        return {
          bg: 'bg-primary/10',
          text: 'text-primary',
          border: `border-primary/20 ${borderWeight}`,
          icon: 'text-primary',
          shadow: shadowWeight
        };
    }
  };

  const getChangeIcon = (changeType) => {
    switch (changeType) {
      case 'increase':
        return 'TrendingUp';
      case 'decrease':
        return 'TrendingDown';
      default:
        return 'Minus';
    }
  };

  const getChangeColor = (changeType) => {
    switch (changeType) {
      case 'increase':
        return 'text-error';
      case 'decrease':
        return 'text-success';
      default:
        return 'text-muted-foreground';
    }
  };

  const renderMiniChart = (trend, color) => {
    const max = Math.max(...trend);
    const min = Math.min(...trend);
    const range = max - min || 1;
    
    return (
      <div className="flex items-end space-x-1 h-8">
        {trend?.map((value, index) => {
          const height = ((value - min) / range) * 24 + 4;
          return (
            <div
              key={index}
              className={`w-1 rounded-sm ${getColorClasses(color, 2)?.bg}`}
              style={{ height: `${height}px` }}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      {statusData?.map((status) => {
        const colors = getColorClasses(status?.color, status?.tier);
        
        return (
          <button
            key={status?.id}
            onClick={() => onCardClick?.(status)}
            className={`w-full bg-card border ${colors?.border} rounded-lg p-6 ${colors?.shadow} hover:shadow-moderate transition-all text-left group`}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center border ${colors?.bg} ${colors?.border}`}>
                <Icon name={status?.icon} size={24} className={colors?.icon} />
              </div>
              
              <div className="flex items-center space-x-1">
                <Icon 
                  name={getChangeIcon(status?.changeType)} 
                  size={16} 
                  className={getChangeColor(status?.changeType)} 
                />
                <span className={`text-sm font-medium ${getChangeColor(status?.changeType)}`}>
                  {status?.change}
                </span>
              </div>
            </div>
            {/* Main Content */}
            <div className="mb-4">
              <div className="flex items-baseline space-x-2 mb-1">
                <h3 className="text-3xl font-bold text-card-foreground">
                  {status?.count}
                </h3>
                <span className="text-sm text-muted-foreground">
                  ({status?.percentage}%)
                </span>
              </div>
              <p className="text-sm font-medium text-card-foreground mb-1">
                {status?.title}
              </p>
              <p className="text-xs text-muted-foreground">
                {status?.description}
              </p>
            </div>
            {/* Mini Chart */}
            <div className="mb-4">
              {renderMiniChart(status?.trend, status?.color)}
            </div>
            {/* Decision Breakdown */}
            <div className="space-y-2 mb-4">
              <p className="text-xs font-medium text-card-foreground">Breakdown:</p>
              <div className="grid grid-cols-1 gap-1 text-xs">
                {Object.entries(status?.details)?.map(([type, count]) => (
                  <div key={type} className="flex justify-between">
                    <span className="text-muted-foreground">{type}:</span>
                    <span className="font-medium text-card-foreground">{count}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* Action Button with hover state */}
            <div className="flex items-center text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
              <span>View details</span>
              <Icon name="ChevronRight" size={14} className="ml-1" />
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default StatusSummaryCards;