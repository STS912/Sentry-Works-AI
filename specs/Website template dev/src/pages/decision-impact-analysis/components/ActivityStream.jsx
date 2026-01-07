import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';

import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const ActivityStream = ({ onEventClick }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterImpact, setFilterImpact] = useState('all');

  const events = [
    {
      id: 1,
      timestamp: '2026-01-06 03:45:22',
      workflow: 'Payment Authorization',
      decisionType: 'Execute',
      dataTouched: ['Financial', 'Regulated'],
      authorityLevel: 'Irreversible',
      governanceStatus: 'Governed',
      impactLevel: 'high',
      user: 'AI Agent - Finance'
    },
    {
      id: 2,
      timestamp: '2026-01-06 03:32:18',
      workflow: 'Customer Onboarding',
      decisionType: 'Approve',
      dataTouched: ['PII'],
      authorityLevel: 'Reversible',
      governanceStatus: 'Governed',
      impactLevel: 'medium',
      user: 'AI Agent - Sales'
    },
    {
      id: 3,
      timestamp: '2026-01-06 03:18:45',
      workflow: 'Access Grant Automation',
      decisionType: 'Execute',
      dataTouched: ['PII', 'Regulated'],
      authorityLevel: 'Irreversible',
      governanceStatus: 'Ungoverned',
      impactLevel: 'high',
      user: 'AI Agent - Security'
    },
    {
      id: 4,
      timestamp: '2026-01-06 02:55:33',
      workflow: 'Document Classification',
      decisionType: 'Modify',
      dataTouched: ['Internal'],
      authorityLevel: 'Reversible',
      governanceStatus: 'Unknown',
      impactLevel: 'low',
      user: 'AI Agent - Operations'
    },
    {
      id: 5,
      timestamp: '2026-01-06 02:41:09',
      workflow: 'Invoice Processing',
      decisionType: 'Approve',
      dataTouched: ['Financial'],
      authorityLevel: 'Reversible',
      governanceStatus: 'Governed',
      impactLevel: 'medium',
      user: 'AI Agent - Finance'
    }
  ];

  const getImpactColor = (level) => {
    switch (level) {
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

  const getGovernanceColor = (status) => {
    switch (status) {
      case 'Governed':
        return 'text-success';
      case 'Ungoverned':
        return 'text-warning';
      case 'Unknown':
        return 'text-muted-foreground';
      default:
        return 'text-muted-foreground';
    }
  };

  const filteredEvents = events?.filter(event => {
    const matchesSearch = Object.values(event)?.some(value =>
      value?.toString()?.toLowerCase()?.includes(searchQuery?.toLowerCase())
    );
    const matchesType = filterType === 'all' || event?.decisionType === filterType;
    const matchesImpact = filterImpact === 'all' || event?.impactLevel === filterImpact;
    return matchesSearch && matchesType && matchesImpact;
  });

  return (
    <div>
      {/* Phase Boundary Indicator */}
      <div className="mb-6 bg-accent/5 border-2 border-accent/30 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
            <Icon name="Eye" size={20} className="text-accent" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-1">Activity Stream — Observational Only</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              This view shows decisions that have been observed in your environment. No blocking or enforcement actions can be taken from this interface. Use this data to understand decision patterns and identify governance gaps.
            </p>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Decision Activity Stream</h3>
        
        <div className="flex flex-col md:flex-row gap-4">
          <Input
            type="search"
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e?.target?.value)}
            className="flex-1"
          />
          <Select
            value={filterType}
            onChange={(e) => setFilterType(e?.target?.value)}
            className="w-full md:w-48"
          >
            <option value="all">All Types</option>
            <option value="Approve">Approve</option>
            <option value="Execute">Execute</option>
            <option value="Modify">Modify</option>
            <option value="Notify">Notify</option>
          </Select>
          <Select
            value={filterImpact}
            onChange={(e) => setFilterImpact(e?.target?.value)}
            className="w-full md:w-48"
          >
            <option value="all">All Impact Levels</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </Select>
        </div>
      </div>

      <div className="space-y-3">
        {filteredEvents?.map((event) => (
          <div
            key={event?.id}
            className="bg-card border border-border rounded-lg p-4 shadow-subtle hover:shadow-moderate transition-smooth cursor-pointer"
            onClick={() => onEventClick?.(event)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <Icon name="Activity" size={16} className="text-primary" />
                  <span className="font-semibold text-foreground">{event?.workflow}</span>
                  <span className={`px-2 py-1 text-xs rounded-md border ${getImpactColor(event?.impactLevel)}`}>
                    {event?.impactLevel?.toUpperCase()}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Decision Type</p>
                    <p className="text-sm font-medium text-foreground">{event?.decisionType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Authority</p>
                    <p className={`text-sm font-medium ${
                      event?.authorityLevel === 'Irreversible' ? 'text-warning' : 'text-foreground'
                    }`}>
                      {event?.authorityLevel}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Governance</p>
                    <p className={`text-sm font-medium ${getGovernanceColor(event?.governanceStatus)}`}>
                      {event?.governanceStatus}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Data Touched</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {event?.dataTouched?.map((data, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 text-xs rounded-md bg-accent/10 text-accent border border-accent/20"
                        >
                          {data}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="text-right ml-4">
                <p className="text-xs text-muted-foreground">{event?.timestamp}</p>
                <p className="text-xs text-muted-foreground mt-1">{event?.user}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredEvents?.length === 0 && (
        <div className="text-center py-12">
          <Icon name="Search" size={48} className="text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No events found matching your filters</p>
        </div>
      )}
    </div>
  );
};

export default ActivityStream;