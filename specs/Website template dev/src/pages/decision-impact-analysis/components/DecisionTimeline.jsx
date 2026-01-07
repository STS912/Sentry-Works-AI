import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';

const DecisionTimeline = () => {
  const [selectedStep, setSelectedStep] = useState(null);

  const timelineSteps = [
    {
      id: 1,
      stage: 'Input',
      title: 'Customer Request Received',
      description: 'New customer onboarding request submitted via web portal',
      timestamp: '2026-01-06 03:30:00',
      status: 'completed',
      authority: 'None',
      governanceGap: false
    },
    {
      id: 2,
      stage: 'Model',
      title: 'AI Model Processing',
      description: 'Request analyzed by customer onboarding AI model',
      timestamp: '2026-01-06 03:30:02',
      status: 'completed',
      authority: 'None',
      governanceGap: false
    },
    {
      id: 3,
      stage: 'Agent',
      title: 'Decision Agent Invoked',
      description: 'Onboarding agent determines approval recommendation',
      timestamp: '2026-01-06 03:30:05',
      status: 'completed',
      authority: 'Advisory',
      governanceGap: false
    },
    {
      id: 4,
      stage: 'Tool',
      title: 'CRM API Called',
      description: 'Customer record creation initiated in CRM system',
      timestamp: '2026-01-06 03:30:08',
      status: 'completed',
      authority: 'Execute',
      governanceGap: false
    },
    {
      id: 5,
      stage: 'Data',
      title: 'PII Data Accessed',
      description: 'Customer personal information written to database',
      timestamp: '2026-01-06 03:30:10',
      status: 'completed',
      authority: 'Write',
      governanceGap: true
    },
    {
      id: 6,
      stage: 'Outcome',
      title: 'Customer Onboarded',
      description: 'Onboarding completed successfully, confirmation sent',
      timestamp: '2026-01-06 03:30:12',
      status: 'completed',
      authority: 'None',
      governanceGap: false
    }
  ];

  const getStageColor = (stage) => {
    switch (stage) {
      case 'Input':
        return 'bg-primary/10 text-primary border-primary/20';
      case 'Model':
        return 'bg-accent/10 text-accent border-accent/20';
      case 'Agent':
        return 'bg-success/10 text-success border-success/20';
      case 'Tool':
        return 'bg-warning/10 text-warning border-warning/20';
      case 'Data':
        return 'bg-error/10 text-error border-error/20';
      case 'Outcome':
        return 'bg-secondary/10 text-secondary border-secondary/20';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getStageIcon = (stage) => {
    switch (stage) {
      case 'Input':
        return 'FileInput';
      case 'Model':
        return 'Brain';
      case 'Agent':
        return 'Bot';
      case 'Tool':
        return 'Wrench';
      case 'Data':
        return 'Database';
      case 'Outcome':
        return 'CheckCircle';
      default:
        return 'Circle';
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Decision Timeline Reconstruction</h3>
        <p className="text-sm text-muted-foreground mt-1">Step-by-step decision flow with authority transitions</p>
      </div>

      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-border"></div>

        {/* Timeline Steps */}
        <div className="space-y-6">
          {timelineSteps?.map((step, index) => (
            <div
              key={step?.id}
              className="relative pl-20 cursor-pointer"
              onClick={() => setSelectedStep(step?.id === selectedStep ? null : step?.id)}
            >
              {/* Timeline Node */}
              <div className={`absolute left-4 w-8 h-8 rounded-full border-2 flex items-center justify-center ${
                getStageColor(step?.stage)
              } ${selectedStep === step?.id ? 'ring-2 ring-primary' : ''}`}>
                <Icon name={getStageIcon(step?.stage)} size={16} />
              </div>

              {/* Step Content */}
              <div className={`bg-card border border-border rounded-lg p-4 shadow-subtle hover:shadow-moderate transition-smooth ${
                step?.governanceGap ? 'ring-2 ring-warning' : ''
              }`}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className={`px-2 py-1 text-xs font-medium rounded-md border ${getStageColor(step?.stage)}`}>
                        {step?.stage}
                      </span>
                      {step?.governanceGap && (
                        <span className="px-2 py-1 text-xs font-medium rounded-md bg-warning/10 text-warning border border-warning/20">
                          GOVERNANCE GAP
                        </span>
                      )}
                    </div>
                    <h4 className="font-semibold text-foreground">{step?.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{step?.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">{step?.timestamp}</p>
                  </div>
                </div>

                {selectedStep === step?.id && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Authority Level</p>
                        <p className="text-sm font-medium text-foreground">{step?.authority}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Status</p>
                        <p className="text-sm font-medium text-success">{step?.status}</p>
                      </div>
                    </div>
                    {step?.governanceGap && (
                      <div className="mt-3 p-3 bg-warning/10 border border-warning/20 rounded-lg">
                        <div className="flex items-start space-x-2">
                          <Icon name="AlertTriangle" size={14} className="text-warning mt-0.5" />
                          <p className="text-xs text-warning">
                            This step involves data access without explicit governance policy
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 p-4 bg-card border border-border rounded-lg">
        <div className="flex items-start space-x-3">
          <Icon name="Info" size={16} className="text-primary mt-0.5" />
          <div>
            <p className="text-sm text-foreground font-medium">Timeline Analysis</p>
            <p className="text-xs text-muted-foreground mt-1">
              Click any step to view detailed authority and governance information. Steps with governance gaps are highlighted.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DecisionTimeline;