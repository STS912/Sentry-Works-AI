import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const InvestigationWorkspace = ({ selectedEvent }) => {
  const [investigations, setInvestigations] = useState([
    {
      id: 1,
      title: 'Ungoverned Access Grant Investigation',
      status: 'active',
      priority: 'high',
      assignee: 'Security Team',
      created: '2026-01-05',
      events: 12,
      findings: 'Multiple ungoverned access grants detected'
    },
    {
      id: 2,
      title: 'Financial Decision Audit',
      status: 'review',
      priority: 'medium',
      assignee: 'Compliance Team',
      created: '2026-01-04',
      events: 8,
      findings: 'All decisions properly governed'
    },
    {
      id: 3,
      title: 'PII Data Access Pattern Analysis',
      status: 'completed',
      priority: 'low',
      assignee: 'Data Privacy Team',
      created: '2026-01-02',
      events: 24,
      findings: 'Normal access patterns observed'
    }
  ]);

  const [newInvestigation, setNewInvestigation] = useState('');

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-primary/10 text-primary border-primary/20';
      case 'review':
        return 'bg-warning/10 text-warning border-warning/20';
      case 'completed':
        return 'bg-success/10 text-success border-success/20';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'text-warning';
      case 'medium':
        return 'text-accent';
      case 'low':
        return 'text-muted-foreground';
      default:
        return 'text-muted-foreground';
    }
  };

  const handleCreateInvestigation = () => {
    if (newInvestigation?.trim()) {
      const investigation = {
        id: investigations?.length + 1,
        title: newInvestigation,
        status: 'active',
        priority: 'medium',
        assignee: 'Unassigned',
        created: new Date()?.toISOString()?.split('T')?.[0],
        events: selectedEvent ? 1 : 0,
        findings: 'Investigation in progress'
      };
      setInvestigations([investigation, ...investigations]);
      setNewInvestigation('');
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Active Investigations</h3>
        
        {selectedEvent && (
          <div className="mb-4 p-4 bg-primary/10 border border-primary/20 rounded-lg">
            <div className="flex items-start space-x-3">
              <Icon name="Info" size={16} className="text-primary mt-0.5" />
              <div>
                <p className="text-sm font-medium text-primary">Event Selected for Investigation</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {selectedEvent?.workflow} - {selectedEvent?.timestamp}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex space-x-2">
          <Input
            type="text"
            placeholder="Create new investigation..."
            value={newInvestigation}
            onChange={(e) => setNewInvestigation(e?.target?.value)}
            onKeyPress={(e) => e?.key === 'Enter' && handleCreateInvestigation()}
            className="flex-1"
          />
          <Button onClick={handleCreateInvestigation} iconName="Plus">
            Create
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {investigations?.map((investigation) => (
          <div
            key={investigation?.id}
            className="bg-card border border-border rounded-lg p-5 shadow-subtle hover:shadow-moderate transition-smooth"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <Icon name="Search" size={16} className="text-primary" />
                  <h4 className="font-semibold text-foreground">{investigation?.title}</h4>
                  <span className={`px-2 py-1 text-xs rounded-md border ${getStatusColor(investigation?.status)}`}>
                    {investigation?.status?.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{investigation?.findings}</p>
              </div>
              <div className="flex items-center space-x-2 ml-4">
                <Icon name="Flag" size={16} className={getPriorityColor(investigation?.priority)} />
                <span className={`text-xs font-medium ${getPriorityColor(investigation?.priority)}`}>
                  {investigation?.priority?.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-border">
              <div>
                <p className="text-xs text-muted-foreground">Assignee</p>
                <p className="text-sm font-medium text-foreground">{investigation?.assignee}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Events</p>
                <p className="text-sm font-medium text-foreground">{investigation?.events}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Created</p>
                <p className="text-sm font-medium text-foreground">{investigation?.created}</p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end space-x-2">
              <Button variant="outline" size="sm" iconName="Eye">
                View Details
              </Button>
              <Button variant="outline" size="sm" iconName="FileText">
                Export Report
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InvestigationWorkspace;