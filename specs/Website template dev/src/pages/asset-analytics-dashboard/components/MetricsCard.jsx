import React from 'react';
import Icon from '../../../components/AppIcon';

const MetricsCard = ({ title, value, change, changeType, icon, color = "primary", severity, description, isSelected, onClick, tier = 2 }) => {
  const getChangeIcon = () => {
    if (changeType === 'increase') return 'TrendingUp';
    if (changeType === 'decrease') return 'TrendingDown';
    return 'Minus';
  };

  const getChangeColor = () => {
    if (changeType === 'increase') return 'text-error';
    if (changeType === 'decrease') return 'text-success';
    return 'text-muted-foreground';
  };

  const getColorClasses = () => {
    switch (color) {
      case 'success':
        return 'bg-success/10 text-success border-success/20';
      case 'warning':
        return 'bg-warning/10 text-warning border-warning/20';
      case 'error':
        return 'bg-error/10 text-error border-error/20';
      case 'accent':
        return 'bg-accent/10 text-accent border-accent/20';
      default:
        return 'bg-primary/10 text-primary border-primary/20';
    }
  };

  const getSeverityIndicator = () => {
    switch (severity) {
      case 'high':
        return 'bg-error';
      case 'medium':
        return 'bg-warning';
      case 'low':
        return 'bg-success';
      default:
        return 'bg-muted';
    }
  };

  const getBorderWeight = () => {
    return tier === 1 ? 'border-2' : 'border';
  };

  return (
    <button
      onClick={onClick}
      className={`w-full bg-card ${getBorderWeight()} rounded-lg p-6 shadow-subtle hover:shadow-moderate transition-all text-left group ${
        isSelected ? 'border-primary ring-2 ring-primary/20' : 'border-border'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center border ${getColorClasses()}`}>
          <Icon name={icon} size={24} />
        </div>
        <div className="flex flex-col items-end space-y-1">
          {severity && (
            <div className={`w-2 h-2 rounded-full ${getSeverityIndicator()}`} title={`${severity} severity`} />
          )}
          {change && (
            <div className={`flex items-center space-x-1 ${getChangeColor()}`}>
              <Icon name={getChangeIcon()} size={16} />
              <span className="text-sm font-medium">{change}</span>
            </div>
          )}
        </div>
      </div>
      
      <div>
        <h3 className="text-2xl font-bold text-card-foreground mb-1">{value}</h3>
        <p className="text-sm font-medium text-card-foreground mb-1">{title}</p>
        {description && (
          <p className="text-xs text-muted-foreground mb-2">{description}</p>
        )}
        <div className="flex items-center text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
          <span>View decisions</span>
          <Icon name="ChevronRight" size={14} className="ml-1" />
        </div>
      </div>
    </button>
  );
};

export default MetricsCard;