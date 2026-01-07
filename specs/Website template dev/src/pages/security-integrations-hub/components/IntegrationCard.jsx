import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const IntegrationCard = ({ integration, onClick, onTestConnection }) => {
  const getHealthColor = (health) => {
    switch (health) {
      case 'healthy':
        return 'text-success';
      case 'warning':
        return 'text-warning';
      case 'error':
        return 'text-error';
      default:
        return 'text-muted-foreground';
    }
  };

  const getHealthBgColor = (health) => {
    switch (health) {
      case 'healthy':
        return 'bg-success/10';
      case 'warning':
        return 'bg-warning/10';
      case 'error':
        return 'bg-error/10';
      default:
        return 'bg-muted';
    }
  };

  const getDataFlowIcon = (flow) => {
    switch (flow) {
      case 'bidirectional':
        return 'ArrowLeftRight';
      case 'inbound':
        return 'ArrowDownLeft';
      case 'outbound':
        return 'ArrowUpRight';
      default:
        return 'Minus';
    }
  };

  return (
    <div
      className="bg-card rounded-lg border border-border p-6 hover:shadow-moderate transition-smooth cursor-pointer"
      onClick={onClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
            getHealthBgColor(integration?.health)
          }`}>
            <Icon name="Plug" size={20} className={getHealthColor(integration?.health)} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">{integration?.name}</h3>
            <p className="text-xs text-muted-foreground">{integration?.category}</p>
          </div>
        </div>
        <div className={`w-2 h-2 rounded-full ${
          integration?.health === 'healthy' ? 'bg-success' :
          integration?.health === 'warning' ? 'bg-warning' : 'bg-error'
        }`} />
      </div>

      {/* Description */}
      <p className="text-sm text-muted-foreground mb-4">{integration?.description}</p>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs text-muted-foreground mb-1">Events Processed</p>
          <p className="text-lg font-semibold text-foreground">
            {integration?.eventsProcessed?.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1">Uptime</p>
          <p className="text-lg font-semibold text-foreground">{integration?.uptime}%</p>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div className="flex items-center space-x-2">
          <Icon name={getDataFlowIcon(integration?.dataFlow)} size={14} className="text-muted-foreground" />
          <span className="text-xs text-muted-foreground capitalize">{integration?.dataFlow}</span>
        </div>
        <div className="flex items-center space-x-2">
          <Icon name="Clock" size={14} className="text-muted-foreground" />
          <span className="text-xs text-muted-foreground">{integration?.lastSync}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-4 flex items-center space-x-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={(e) => {
            e?.stopPropagation();
            onTestConnection();
          }}
        >
          <Icon name="Zap" size={14} className="mr-2" />
          Test Connection
        </Button>
        <Button variant="ghost" size="icon" onClick={(e) => e?.stopPropagation()}>
          <Icon name="Settings" size={16} />
        </Button>
      </div>
    </div>
  );
};

export default IntegrationCard;