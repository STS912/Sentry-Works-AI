import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const APIManagementConsole = () => {
  const [selectedEndpoint, setSelectedEndpoint] = useState(null);

  const apiEndpoints = [
    {
      id: 1,
      name: 'Decision Events API',
      method: 'POST',
      path: '/api/v1/decision-events',
      description: 'Submit decision event data',
      rateLimit: '1000 req/min',
      authentication: 'API Key',
      status: 'active'
    },
    {
      id: 2,
      name: 'Workflow Inventory API',
      method: 'GET',
      path: '/api/v1/workflows',
      description: 'Retrieve workflow inventory',
      rateLimit: '500 req/min',
      authentication: 'OAuth 2.0',
      status: 'active'
    },
    {
      id: 3,
      name: 'Authority Matrix API',
      method: 'GET',
      path: '/api/v1/authority-matrix',
      description: 'Access authority matrix data',
      rateLimit: '200 req/min',
      authentication: 'API Key',
      status: 'active'
    },
    {
      id: 4,
      name: 'Webhook Configuration',
      method: 'POST',
      path: '/api/v1/webhooks',
      description: 'Configure webhook endpoints',
      rateLimit: '100 req/min',
      authentication: 'API Key',
      status: 'active'
    }
  ];

  const webhooks = [
    {
      id: 1,
      name: 'Decision Alert Webhook',
      url: 'https://example.com/webhooks/decision-alert',
      events: ['decision.created', 'decision.high_risk'],
      status: 'active',
      lastTriggered: '5 minutes ago'
    },
    {
      id: 2,
      name: 'Governance Violation Webhook',
      url: 'https://example.com/webhooks/governance',
      events: ['governance.violation', 'policy.missing'],
      status: 'active',
      lastTriggered: '2 hours ago'
    }
  ];

  const getMethodColor = (method) => {
    switch (method) {
      case 'GET':
        return 'bg-success/10 text-success';
      case 'POST':
        return 'bg-primary/10 text-primary';
      case 'PUT':
        return 'bg-warning/10 text-warning';
      case 'DELETE':
        return 'bg-error/10 text-error';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-8">
      {/* API Endpoints Section */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-foreground">API Endpoints</h2>
            <p className="text-sm text-muted-foreground mt-1">Manage custom integration endpoints and authentication</p>
          </div>
          <Button>
            <Icon name="Plus" size={16} className="mr-2" />
            Create API Key
          </Button>
        </div>

        <div className="space-y-4">
          {apiEndpoints?.map((endpoint) => (
            <div
              key={endpoint?.id}
              className="bg-card rounded-lg border border-border p-6 hover:shadow-moderate transition-smooth cursor-pointer"
              onClick={() => setSelectedEndpoint(endpoint)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getMethodColor(endpoint?.method)}`}>
                      {endpoint?.method}
                    </span>
                    <code className="text-sm font-mono text-foreground">{endpoint?.path}</code>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">{endpoint?.name}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{endpoint?.description}</p>
                  <div className="flex items-center space-x-6 text-xs text-muted-foreground">
                    <div className="flex items-center space-x-2">
                      <Icon name="Zap" size={14} />
                      <span>{endpoint?.rateLimit}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Icon name="Lock" size={14} />
                      <span>{endpoint?.authentication}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 rounded-full bg-success" />
                      <span className="capitalize">{endpoint?.status}</span>
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="icon">
                  <Icon name="ChevronRight" size={20} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Webhooks Section */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-foreground">Webhooks</h2>
            <p className="text-sm text-muted-foreground mt-1">Configure webhook endpoints for event notifications</p>
          </div>
          <Button>
            <Icon name="Plus" size={16} className="mr-2" />
            Add Webhook
          </Button>
        </div>

        <div className="space-y-4">
          {webhooks?.map((webhook) => (
            <div
              key={webhook?.id}
              className="bg-card rounded-lg border border-border p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-1">{webhook?.name}</h3>
                  <code className="text-sm font-mono text-muted-foreground">{webhook?.url}</code>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-success" />
                  <span className="text-xs text-muted-foreground capitalize">{webhook?.status}</span>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2">Subscribed Events:</p>
                <div className="flex flex-wrap gap-2">
                  {webhook?.events?.map((event, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-muted rounded text-xs font-mono text-foreground"
                    >
                      {event}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-border">
                <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                  <Icon name="Clock" size={14} />
                  <span>Last triggered: {webhook?.lastTriggered}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm">
                    <Icon name="Zap" size={14} className="mr-2" />
                    Test
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Icon name="Settings" size={16} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* API Keys Section */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-foreground">API Keys</h2>
            <p className="text-sm text-muted-foreground mt-1">Manage authentication tokens and access control</p>
          </div>
        </div>

        <div className="bg-card rounded-lg border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-medium text-foreground">Production API Key</h3>
              <code className="text-xs font-mono text-muted-foreground">sk_prod_••••••••••••••••</code>
            </div>
            <Button variant="outline" size="sm">
              <Icon name="Copy" size={14} className="mr-2" />
              Copy
            </Button>
          </div>
          <div className="flex items-center space-x-6 text-xs text-muted-foreground">
            <div className="flex items-center space-x-2">
              <Icon name="Calendar" size={14} />
              <span>Created: Jan 15, 2026</span>
            </div>
            <div className="flex items-center space-x-2">
              <Icon name="Activity" size={14} />
              <span>Last used: 2 minutes ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default APIManagementConsole;