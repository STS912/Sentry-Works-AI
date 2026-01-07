import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const TopExposures = ({ onExposureClick }) => {
  const exposures = [
    {
      id: 1,
      severity: 'high',
      decisionType: 'Access Grant Automation',
      risk: 'Irreversible decision with regulated data access',
      dataInvolved: ['PII', 'Regulated'],
      governanceGap: 'No governing policy present',
      impactScore: 92
    },
    {
      id: 2,
      severity: 'high',
      decisionType: 'Payment Authorization',
      risk: 'Ungoverned financial decision authority',
      dataInvolved: ['Financial', 'Regulated'],
      governanceGap: 'Owner unassigned',
      impactScore: 88
    },
    {
      id: 3,
      severity: 'medium',
      decisionType: 'Document Classification',
      risk: 'Unknown governance state for PII handling',
      dataInvolved: ['PII', 'Internal'],
      governanceGap: 'Governance status unknown',
      impactScore: 67
    },
    {
      id: 4,
      severity: 'medium',
      decisionType: 'Customer Data Export',
      risk: 'Reversible but lacks audit trail',
      dataInvolved: ['PII'],
      governanceGap: 'Auditability not configured',
      impactScore: 54
    },
    {
      id: 5,
      severity: 'low',
      decisionType: 'Report Generation',
      risk: 'Internal data access without explicit approval',
      dataInvolved: ['Internal'],
      governanceGap: 'Approval workflow missing',
      impactScore: 38
    }
  ];

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high':
        return 'bg-warning/10 text-warning border-warning/20';
      case 'medium':
        return 'bg-accent/10 text-accent border-accent/20';
      case 'low':
        return 'bg-muted text-muted-foreground border-border';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'high':
        return 'AlertTriangle';
      case 'medium':
        return 'AlertCircle';
      case 'low':
        return 'Info';
      default:
        return 'Info';
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Top Security Exposures</h3>
        <p className="text-sm text-muted-foreground mt-1">Prioritized AI decision risks requiring attention</p>
      </div>
      <div className="space-y-4">
        {exposures?.map((exposure) => (
          <div
            key={exposure?.id}
            className="bg-card border border-border rounded-lg p-5 shadow-subtle hover:shadow-moderate transition-smooth cursor-pointer"
            onClick={() => onExposureClick?.(exposure)}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-lg border ${getSeverityColor(exposure?.severity)}`}>
                  <Icon name={getSeverityIcon(exposure?.severity)} size={20} />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">{exposure?.decisionType}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{exposure?.risk}</p>
                </div>
              </div>
              <div className="flex flex-col items-end space-y-2">
                <span className={`px-3 py-1 text-xs font-medium rounded-md border ${getSeverityColor(exposure?.severity)}`}>
                  {exposure?.severity?.toUpperCase()}
                </span>
                <div className="flex items-center space-x-1">
                  <span className="text-xs text-muted-foreground">Impact:</span>
                  <span className="text-sm font-bold text-foreground">{exposure?.impactScore}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-border">
              <div>
                <p className="text-xs text-muted-foreground mb-2">Data Involved</p>
                <div className="flex flex-wrap gap-1">
                  {exposure?.dataInvolved?.map((data, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 text-xs rounded-md bg-accent/10 text-accent border border-accent/20"
                    >
                      {data}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-2">Governance Gap</p>
                <div className="flex items-center space-x-2">
                  <Icon name="AlertCircle" size={14} className="text-warning" />
                  <span className="text-sm text-foreground">{exposure?.governanceGap}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end space-x-2">
              <Button
                variant="outline"
                size="sm"
                iconName="Eye"
                onClick={(e) => {
                  e?.stopPropagation();
                  onExposureClick?.(exposure);
                }}
              >
                View Details
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TopExposures;