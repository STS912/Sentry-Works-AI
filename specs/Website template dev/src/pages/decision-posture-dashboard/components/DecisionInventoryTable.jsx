import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const DecisionInventoryTable = ({ onDecisionClick }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const decisions = [
    {
      id: 1,
      workflowName: 'Customer Onboarding Approval',
      decisionTypes: ['Approve', 'Modify'],
      authorityLevel: 'Reversible',
      dataScope: ['PII', 'Financial'],
      governanceStatus: 'Governed',
      owner: 'Sarah Chen',
      status: 'active'
    },
    {
      id: 2,
      workflowName: 'Payment Authorization',
      decisionTypes: ['Execute', 'Notify'],
      authorityLevel: 'Irreversible',
      dataScope: ['Financial', 'Regulated'],
      governanceStatus: 'Governed',
      owner: 'Michael Torres',
      status: 'active'
    },
    {
      id: 3,
      workflowName: 'Document Classification',
      decisionTypes: ['Modify'],
      authorityLevel: 'Reversible',
      dataScope: ['Internal'],
      governanceStatus: 'Ungoverned',
      owner: 'Unassigned',
      status: 'review'
    },
    {
      id: 4,
      workflowName: 'Access Grant Automation',
      decisionTypes: ['Approve', 'Execute'],
      authorityLevel: 'Irreversible',
      dataScope: ['PII', 'Regulated'],
      governanceStatus: 'Unknown',
      owner: 'Unassigned',
      status: 'risk'
    },
    {
      id: 5,
      workflowName: 'Invoice Processing',
      decisionTypes: ['Approve', 'Modify', 'Notify'],
      authorityLevel: 'Reversible',
      dataScope: ['Financial'],
      governanceStatus: 'Governed',
      owner: 'Lisa Anderson',
      status: 'active'
    }
  ];

  const getGovernanceStatusColor = (status) => {
    switch (status) {
      case 'Governed':
        return 'bg-success/10 text-success border-success/20';
      case 'Ungoverned':
        return 'bg-warning/10 text-warning border-warning/20';
      case 'Unknown':
        return 'bg-muted text-muted-foreground border-border';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getAuthorityColor = (level) => {
    return level === 'Irreversible' ?'text-warning font-medium' :'text-muted-foreground';
  };

  const filteredDecisions = decisions?.filter(decision =>
    Object.values(decision)?.some(value =>
      value?.toString()?.toLowerCase()?.includes(searchQuery?.toLowerCase())
    )
  );

  return (
    <div>
      <div className="mb-4">
        <Input
          type="search"
          placeholder="Search workflows, owners, or decision types..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e?.target?.value)}
          className="max-w-md"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Workflow Name</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Decision Types</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Authority</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Data Scope</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Governance</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Owner</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredDecisions?.map((decision) => (
              <tr
                key={decision?.id}
                className="border-b border-border hover:bg-muted/50 transition-smooth cursor-pointer"
                onClick={() => onDecisionClick(decision)}
              >
                <td className="py-4 px-4">
                  <div className="flex items-center space-x-2">
                    <Icon name="GitBranch" size={16} className="text-muted-foreground" />
                    <span className="font-medium text-foreground">{decision?.workflowName}</span>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="flex flex-wrap gap-1">
                    {decision?.decisionTypes?.map((type, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 text-xs rounded-md bg-primary/10 text-primary border border-primary/20"
                      >
                        {type}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-4 px-4">
                  <span className={getAuthorityColor(decision?.authorityLevel)}>
                    {decision?.authorityLevel}
                  </span>
                </td>
                <td className="py-4 px-4">
                  <div className="flex flex-wrap gap-1">
                    {decision?.dataScope?.map((scope, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 text-xs rounded-md bg-accent/10 text-accent border border-accent/20"
                      >
                        {scope}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-4 px-4">
                  <span className={`px-3 py-1 text-xs rounded-md border ${getGovernanceStatusColor(decision?.governanceStatus)}`}>
                    {decision?.governanceStatus}
                  </span>
                </td>
                <td className="py-4 px-4 text-sm text-foreground">{decision?.owner}</td>
                <td className="py-4 px-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    iconName="Eye"
                    onClick={(e) => {
                      e?.stopPropagation();
                      onDecisionClick(decision);
                    }}
                  >
                    View
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DecisionInventoryTable;