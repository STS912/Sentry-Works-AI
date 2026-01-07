import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const IntegrationDetailPanel = ({ integration, isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('overview');

  if (!integration || !isOpen) return null;

  const activityLog = [
    {
      id: 1,
      action: 'Data Sync Completed',
      timestamp: new Date(Date.now() - 2 * 60 * 1000),
      status: 'success',
      details: '1,234 events processed'
    },
    {
      id: 2,
      action: 'Configuration Updated',
      timestamp: new Date(Date.now() - 45 * 60 * 1000),
      status: 'success',
      details: 'Sync frequency changed to real-time'
    },
    {
      id: 3,
      action: 'Connection Test',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      status: 'success',
      details: 'Response time: 45ms'
    },
    {
      id: 4,
      action: 'Authentication Renewed',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      status: 'success',
      details: 'OAuth token refreshed'
    }
  ];

  const formatDateTime = (date) => {
    return date?.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 z-50 lg:relative lg:inset-auto">
      <div className="fixed inset-0 bg-black/20" onClick={onClose} />
      
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-2xl bg-card border-l border-border shadow-elevated overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border p-6 z-10">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Icon name="Plug" size={24} className="text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">{integration?.name}</h2>
                <p className="text-sm text-muted-foreground">{integration?.category}</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <Icon name="X" size={20} />
            </Button>
          </div>

          {/* Tabs */}
          <div className="flex items-center space-x-4 mt-6">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-2 text-sm font-medium border-b-2 transition-smooth ${
                activeTab === 'overview' ?'border-primary text-primary' :'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('configuration')}
              className={`pb-2 text-sm font-medium border-b-2 transition-smooth ${
                activeTab === 'configuration' ?'border-primary text-primary' :'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Configuration
            </button>
            <button
              onClick={() => setActiveTab('activity')}
              className={`pb-2 text-sm font-medium border-b-2 transition-smooth ${
                activeTab === 'activity' ?'border-primary text-primary' :'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Activity Log
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Status Section */}
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Integration Status</h3>
                <div className="bg-muted rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">Health Status</span>
                    <span className={`text-sm font-medium capitalize ${
                      integration?.health === 'healthy' ? 'text-success' :
                      integration?.health === 'warning' ? 'text-warning' : 'text-error'
                    }`}>
                      {integration?.health}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">Connection Status</span>
                    <span className="text-sm font-medium text-success">Connected</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">Last Sync</span>
                    <span className="text-sm text-muted-foreground">{integration?.lastSync}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">Uptime</span>
                    <span className="text-sm font-medium text-foreground">{integration?.uptime}%</span>
                  </div>
                </div>
              </div>

              {/* Metrics Section */}
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Performance Metrics</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-card border border-border rounded-lg p-4">
                    <p className="text-xs text-muted-foreground mb-1">Events Processed</p>
                    <p className="text-2xl font-bold text-foreground">
                      {integration?.eventsProcessed?.toLocaleString()}
                    </p>
                    <p className="text-xs text-success mt-1">+12% from last week</p>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-4">
                    <p className="text-xs text-muted-foreground mb-1">Sync Frequency</p>
                    <p className="text-2xl font-bold text-foreground">{integration?.syncFrequency}</p>
                    <p className="text-xs text-muted-foreground mt-1">Configured</p>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-4">
                    <p className="text-xs text-muted-foreground mb-1">Data Flow</p>
                    <p className="text-lg font-semibold text-foreground capitalize">{integration?.dataFlow}</p>
                    <p className="text-xs text-muted-foreground mt-1">Active</p>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-4">
                    <p className="text-xs text-muted-foreground mb-1">Error Rate</p>
                    <p className="text-2xl font-bold text-foreground">0.02%</p>
                    <p className="text-xs text-success mt-1">Within threshold</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Description</h3>
                <p className="text-sm text-foreground">{integration?.description}</p>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-3 pt-4">
                <Button className="flex-1">
                  <Icon name="Zap" size={16} className="mr-2" />
                  Test Connection
                </Button>
                <Button variant="outline" className="flex-1">
                  <Icon name="Settings" size={16} className="mr-2" />
                  Configure
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'configuration' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Connection Settings</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Endpoint URL</label>
                    <input
                      type="text"
                      value="https://api.example.com/v1"
                      readOnly
                      className="w-full px-3 py-2 border border-border rounded-md bg-muted text-foreground"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Authentication Method</label>
                    <input
                      type="text"
                      value="OAuth 2.0"
                      readOnly
                      className="w-full px-3 py-2 border border-border rounded-md bg-muted text-foreground"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Sync Frequency</label>
                    <select className="w-full px-3 py-2 border border-border rounded-md bg-card text-foreground">
                      <option>Real-time</option>
                      <option>Every 5 minutes</option>
                      <option>Every 15 minutes</option>
                      <option>Every 30 minutes</option>
                      <option>Hourly</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Data Mapping</h3>
                <div className="bg-muted rounded-lg p-4">
                  <p className="text-sm text-muted-foreground">Configure field mappings and data transformation rules</p>
                  <Button variant="outline" size="sm" className="mt-3">
                    <Icon name="Edit" size={14} className="mr-2" />
                    Edit Mappings
                  </Button>
                </div>
              </div>

              <div className="flex items-center space-x-3 pt-4">
                <Button className="flex-1">Save Changes</Button>
                <Button variant="outline" className="flex-1">Reset to Default</Button>
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground mb-3">Recent Activity</h3>
              {activityLog?.map((log) => (
                <div key={log?.id} className="bg-card border border-border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${
                        log?.status === 'success' ? 'bg-success' :
                        log?.status === 'warning' ? 'bg-warning' : 'bg-error'
                      }`} />
                      <span className="text-sm font-medium text-foreground">{log?.action}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{formatDateTime(log?.timestamp)}</span>
                  </div>
                  <p className="text-sm text-muted-foreground ml-5">{log?.details}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IntegrationDetailPanel;