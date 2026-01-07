import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';

const DecisionGraph = ({ onNodeClick }) => {
  const [selectedNode, setSelectedNode] = useState(null);

  const nodes = [
    { id: 'w1', type: 'workflow', label: 'Customer Onboarding', x: 100, y: 150, connections: ['d1', 'd2'] },
    { id: 'd1', type: 'decision', label: 'Approve Request', x: 300, y: 100, connections: ['t1'] },
    { id: 'd2', type: 'decision', label: 'Modify Profile', x: 300, y: 200, connections: ['t2'] },
    { id: 't1', type: 'tool', label: 'CRM API', x: 500, y: 100, connections: ['data1'] },
    { id: 't2', type: 'tool', label: 'Database', x: 500, y: 200, connections: ['data2'] },
    { id: 'data1', type: 'data', label: 'Customer PII', x: 700, y: 100, connections: [] },
    { id: 'data2', type: 'data', label: 'Financial Data', x: 700, y: 200, connections: [] }
  ];

  const getNodeColor = (type) => {
    switch (type) {
      case 'workflow':
        return 'bg-primary/10 border-primary text-primary';
      case 'decision':
        return 'bg-accent/10 border-accent text-accent';
      case 'tool':
        return 'bg-success/10 border-success text-success';
      case 'data':
        return 'bg-warning/10 border-warning text-warning';
      default:
        return 'bg-muted border-border text-muted-foreground';
    }
  };

  const getNodeIcon = (type) => {
    switch (type) {
      case 'workflow':
        return 'GitBranch';
      case 'decision':
        return 'GitCommit';
      case 'tool':
        return 'Wrench';
      case 'data':
        return 'Database';
      default:
        return 'Circle';
    }
  };

  const handleNodeClick = (node) => {
    setSelectedNode(node?.id);
    onNodeClick?.({
      id: node?.id,
      workflowName: node?.label,
      type: node?.type
    });
  };

  return (
    <div className="relative">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Decision Relationship Graph</h3>
          <p className="text-sm text-muted-foreground mt-1">Visual representation of decision flows and data access</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-primary"></div>
            <span className="text-xs text-muted-foreground">Workflow</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-accent"></div>
            <span className="text-xs text-muted-foreground">Decision</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-success"></div>
            <span className="text-xs text-muted-foreground">Tool</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-warning"></div>
            <span className="text-xs text-muted-foreground">Data</span>
          </div>
        </div>
      </div>

      <div className="bg-muted/30 rounded-lg p-8 min-h-[500px] relative overflow-hidden">
        <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }}>
          {nodes?.map((node) =>
            node?.connections?.map((targetId) => {
              const target = nodes?.find((n) => n?.id === targetId);
              if (!target) return null;
              return (
                <line
                  key={`${node?.id}-${targetId}`}
                  x1={node?.x + 60}
                  y1={node?.y + 20}
                  x2={target?.x}
                  y2={target?.y + 20}
                  stroke="#CBD5E1"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
              );
            })
          )}
        </svg>

        {nodes?.map((node) => (
          <div
            key={node?.id}
            className={`absolute cursor-pointer transition-smooth hover:scale-105 ${
              selectedNode === node?.id ? 'ring-2 ring-primary' : ''
            }`}
            style={{ left: `${node?.x}px`, top: `${node?.y}px`, zIndex: 1 }}
            onClick={() => handleNodeClick(node)}
          >
            <div className={`px-4 py-2 rounded-lg border-2 ${getNodeColor(node?.type)} shadow-subtle`}>
              <div className="flex items-center space-x-2">
                <Icon name={getNodeIcon(node?.type)} size={16} />
                <span className="text-sm font-medium whitespace-nowrap">{node?.label}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 p-4 bg-card border border-border rounded-lg">
        <div className="flex items-start space-x-3">
          <Icon name="Info" size={16} className="text-primary mt-0.5" />
          <div>
            <p className="text-sm text-foreground font-medium">Interactive Decision Graph</p>
            <p className="text-xs text-muted-foreground mt-1">
              Click any node to view detailed information. Lines represent decision flow relationships.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DecisionGraph;