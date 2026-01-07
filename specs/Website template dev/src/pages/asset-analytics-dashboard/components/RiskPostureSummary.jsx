import React from 'react';
import Icon from '../../../components/AppIcon';

const RiskPostureSummary = ({ onTileClick }) => {
  const riskTiles = [
    {
      id: 'ungoverned',
      title: 'Ungoverned Decisions',
      count: 47,
      severity: 'critical',
      tier: 1,
      icon: 'ShieldAlert',
      description: 'Decisions that can proceed without policy gates or governance controls',
      trend: '+8 this week'
    },
    {
      id: 'irreversible',
      title: 'Irreversible Decisions',
      count: 23,
      severity: 'critical',
      tier: 1,
      icon: 'AlertTriangle',
      description: 'Workflows allowed to execute permanent, non-reversible authority',
      trend: '+3 this week'
    },
    {
      id: 'sensitive-data',
      title: 'Decisions Touching Regulated Data',
      count: 89,
      severity: 'high',
      tier: 2,
      icon: 'Database',
      description: 'Workflows that can access PII, financial, or regulated data classes',
      trend: '+12 this week'
    },
    {
      id: 'no-owner',
      title: 'Decisions Without Owners',
      count: 34,
      severity: 'high',
      tier: 2,
      icon: 'UserX',
      description: 'Workflows allowed to execute without assigned accountability',
      trend: '-5 this week'
    }
  ];

  const getSeverityStyles = (severity, tier) => {
    const borderWeight = tier === 1 ? 'border-[3px]' : 'border-2';
    
    switch (severity) {
      case 'critical':
        return {
          bg: 'bg-error/5',
          border: `border-error ${borderWeight}`,
          text: 'text-error',
          iconBg: 'bg-error/10',
          countText: 'text-error',
          indicator: 'bg-error'
        };
      case 'high':
        return {
          bg: 'bg-warning/5',
          border: `border-warning ${borderWeight}`,
          text: 'text-warning',
          iconBg: 'bg-warning/10',
          countText: 'text-warning',
          indicator: 'bg-warning'
        };
      case 'medium':
        return {
          bg: 'bg-accent/5',
          border: `border-accent ${borderWeight}`,
          text: 'text-accent',
          iconBg: 'bg-accent/10',
          countText: 'text-accent',
          indicator: 'bg-accent'
        };
      default:
        return {
          bg: 'bg-muted/5',
          border: `border-border ${borderWeight}`,
          text: 'text-muted-foreground',
          iconBg: 'bg-muted',
          countText: 'text-foreground',
          indicator: 'bg-muted'
        };
    }
  };

  return (
    <div className="mb-8">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-foreground mb-1">Decision Risk Posture</h2>
        <p className="text-sm text-muted-foreground">High-priority risk concentrations requiring immediate attention</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {riskTiles?.map((tile) => {
          const styles = getSeverityStyles(tile?.severity, tile?.tier);
          
          return (
            <button
              key={tile?.id}
              onClick={() => onTileClick?.(tile)}
              className={`relative bg-card ${styles?.border} ${styles?.bg} rounded-lg p-6 text-left transition-all hover:shadow-lg hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-primary/20 group`}
            >
              {/* Severity Indicator */}
              <div className={`absolute top-0 left-0 w-1 h-full ${styles?.indicator} rounded-l-lg`} />
              
              {/* Icon */}
              <div className={`w-14 h-14 rounded-lg flex items-center justify-center ${styles?.iconBg} mb-4`}>
                <Icon name={tile?.icon} size={28} className={styles?.text} />
              </div>
              
              {/* Count */}
              <div className="mb-2">
                <div className={`text-4xl font-bold ${styles?.countText} mb-1`}>
                  {tile?.count}
                </div>
                <div className="text-xs text-muted-foreground font-medium">
                  {tile?.trend}
                </div>
              </div>
              
              {/* Title & Description */}
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-foreground mb-1">
                  {tile?.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {tile?.description}
                </p>
              </div>
              
              {/* View Link with hover state */}
              <div className="flex items-center text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                <span>View decisions</span>
                <Icon name="ChevronRight" size={14} className="ml-1" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default RiskPostureSummary;