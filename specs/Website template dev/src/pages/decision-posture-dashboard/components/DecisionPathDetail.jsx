import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const DecisionPathDetail = ({ decision, isOpen, onClose }) => {
  if (!decision || !isOpen) return null;

  const mockDetailData = {
    decisionContext: {
      type: decision?.decisionTypes?.[0] || 'Approve',
      authority: decision?.authorityLevel || 'Reversible',
      irreversibility: decision?.authorityLevel === 'Irreversible' ? 'Yes' : 'No',
      executionMode: 'Automated'
    },
    toolsInvoked: [
      { name: 'CRM API', version: 'v2.1', status: 'active' },
      { name: 'Payment Gateway', version: 'v1.8', status: 'active' }
    ],
    dataAccessed: decision?.dataScope || ['PII', 'Financial'],
    governanceState: {
      policyPresent: decision?.governanceStatus === 'Governed',
      owner: decision?.owner || 'Unassigned',
      auditability: decision?.governanceStatus === 'Governed' ? 'Enabled' : 'Disabled',
      lastReview: decision?.governanceStatus === 'Governed' ? '2025-12-15' : 'Never'
    }
  };

  return (
    <div className="fixed inset-0 z-50 lg:relative lg:inset-auto">
      <div className="fixed inset-0 bg-black/20 lg:hidden" onClick={onClose} />
      
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-card border-l border-border shadow-elevated lg:relative lg:w-96 overflow-y-auto">
        <div className="sticky top-0 bg-card border-b border-border p-6 z-10">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-bold text-foreground">Decision Path Detail</h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <Icon name="X" size={20} />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">{decision?.workflowName}</p>
        </div>

        <div className="p-6 space-y-6">
          {/* Decision Context */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center space-x-2">
              <Icon name="GitBranch" size={16} className="text-primary" />
              <span>Decision Context</span>
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-sm text-muted-foreground">Type</span>
                <span className="text-sm font-medium text-foreground">{mockDetailData?.decisionContext?.type}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-sm text-muted-foreground">Authority</span>
                <span className="text-sm font-medium text-foreground">{mockDetailData?.decisionContext?.authority}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-sm text-muted-foreground">Irreversible</span>
                <span className={`text-sm font-medium ${
                  mockDetailData?.decisionContext?.irreversibility === 'Yes' ? 'text-warning' : 'text-success'
                }`}>
                  {mockDetailData?.decisionContext?.irreversibility}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-sm text-muted-foreground">Execution Mode</span>
                <span className="text-sm font-medium text-foreground">{mockDetailData?.decisionContext?.executionMode}</span>
              </div>
            </div>
          </div>

          {/* Tools Invoked */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center space-x-2">
              <Icon name="Wrench" size={16} className="text-success" />
              <span>Tools Invoked</span>
            </h3>
            <div className="space-y-2">
              {mockDetailData?.toolsInvoked?.map((tool, idx) => (
                <div key={idx} className="p-3 bg-muted rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">{tool?.name}</span>
                    <span className="text-xs px-2 py-1 rounded-md bg-success/10 text-success border border-success/20">
                      {tool?.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{tool?.version}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Data Accessed */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center space-x-2">
              <Icon name="Database" size={16} className="text-warning" />
              <span>Data Accessed</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {mockDetailData?.dataAccessed?.map((data, idx) => (
                <span
                  key={idx}
                  className="px-3 py-2 text-sm rounded-md bg-accent/10 text-accent border border-accent/20"
                >
                  {data}
                </span>
              ))}
            </div>
          </div>

          {/* Governance State */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center space-x-2">
              <Icon name="Shield" size={16} className="text-primary" />
              <span>Governance State</span>
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-sm text-muted-foreground">Policy Present</span>
                <span className={`text-sm font-medium ${
                  mockDetailData?.governanceState?.policyPresent ? 'text-success' : 'text-error'
                }`}>
                  {mockDetailData?.governanceState?.policyPresent ? 'Yes' : 'No'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-sm text-muted-foreground">Owner</span>
                <span className="text-sm font-medium text-foreground">{mockDetailData?.governanceState?.owner}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-sm text-muted-foreground">Auditability</span>
                <span className={`text-sm font-medium ${
                  mockDetailData?.governanceState?.auditability === 'Enabled' ? 'text-success' : 'text-error'
                }`}>
                  {mockDetailData?.governanceState?.auditability}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-sm text-muted-foreground">Last Review</span>
                <span className="text-sm font-medium text-foreground">{mockDetailData?.governanceState?.lastReview}</span>
              </div>
            </div>
          </div>

          {/* Callout */}
          {!mockDetailData?.governanceState?.policyPresent && (
            <div className="p-4 bg-warning/10 border border-warning/20 rounded-lg">
              <div className="flex items-start space-x-3">
                <Icon name="AlertTriangle" size={16} className="text-warning mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-warning">Governance Gap Detected</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    This decision can be executed without a governing policy.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DecisionPathDetail;