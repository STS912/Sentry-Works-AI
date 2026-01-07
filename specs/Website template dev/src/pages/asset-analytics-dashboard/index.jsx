import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';

// Import all components
import MetricsCard from './components/MetricsCard';
import StatusSummaryCards from './components/StatusSummaryCards';
import FilterPanel from './components/FilterPanel';
import ExportPanel from './components/ExportPanel';
import RiskPostureSummary from './components/RiskPostureSummary';

const AssetAnalyticsDashboard = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [filtersCollapsed, setFiltersCollapsed] = useState(false);
  const [showExportPanel, setShowExportPanel] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [filters, setFilters] = useState({});
  const [selectedKPI, setSelectedKPI] = useState(null);
  const [showActionModal, setShowActionModal] = useState(null);

  // Security-focused KPIs
  const keyMetrics = [
    {
      title: 'AI Workflows with Irreversible Authority',
      value: '23',
      severity: 'high',
      tier: 1,
      change: '+3',
      changeType: 'increase',
      icon: 'AlertTriangle',
      color: 'error',
      description: 'Workflows that can execute irreversible decisions'
    },
    {
      title: 'Decisions Without Policy Gates',
      value: '47',
      severity: 'high',
      tier: 1,
      change: '+8',
      changeType: 'increase',
      icon: 'ShieldAlert',
      color: 'warning',
      description: 'Ungoverned decision paths requiring policy coverage'
    },
    {
      title: 'Decisions Touching Sensitive or Regulated Data',
      value: '89',
      severity: 'medium',
      tier: 2,
      change: '+12',
      changeType: 'increase',
      icon: 'Database',
      color: 'warning',
      description: 'Decisions accessing PII, financial, or regulated data'
    },
    {
      title: 'Decision Paths Without Assigned Owners',
      value: '34',
      severity: 'medium',
      tier: 2,
      change: '-5',
      changeType: 'decrease',
      icon: 'UserX',
      color: 'accent',
      description: 'Unassigned accountability for decision workflows'
    }
  ];

  // Top ungoverned decisions
  const topUngovernedDecisions = [
    {
      id: 'UGD-001',
      workflow: 'Customer Refund Approval',
      decisionType: 'Approve',
      authority: 'Irreversible',
      dataAccess: 'Financial, PII',
      riskLevel: 'high',
      missingControls: ['Policy Gate', 'Owner Assignment']
    },
    {
      id: 'UGD-002',
      workflow: 'User Account Deletion',
      decisionType: 'Execute',
      authority: 'Irreversible',
      dataAccess: 'PII, Internal',
      riskLevel: 'high',
      missingControls: ['Policy Gate', 'Audit Trail']
    },
    {
      id: 'UGD-003',
      workflow: 'Pricing Adjustment',
      decisionType: 'Modify',
      authority: 'Reversible',
      dataAccess: 'Financial',
      riskLevel: 'medium',
      missingControls: ['Owner Assignment']
    }
  ];

  // Highest-risk decision paths
  const highestRiskPaths = [
    {
      id: 'HRP-001',
      path: 'AI Agent → Payment Processing → Bank API',
      riskFactors: ['Irreversible', 'Financial Data', 'No Policy'],
      exposure: 'Critical',
      affectedWorkflows: 12
    },
    {
      id: 'HRP-002',
      path: 'AI Agent → User Data Modification → Database',
      riskFactors: ['PII Access', 'No Owner', 'Ungoverned'],
      exposure: 'High',
      affectedWorkflows: 8
    },
    {
      id: 'HRP-003',
      path: 'AI Agent → Contract Generation → Legal System',
      riskFactors: ['Regulated Data', 'No Audit', 'Autonomous'],
      exposure: 'High',
      affectedWorkflows: 6
    }
  ];

  // Sensitive data exposure by decision type
  const sensitiveDataExposure = [
    { 
      type: 'Approve Decisions', 
      pii: 45, 
      financial: 32, 
      regulated: 18, 
      total: 95,
      insight: 'Highest PII exposure — most decisions lack data access constraints'
    },
    { 
      type: 'Modify Decisions', 
      pii: 38, 
      financial: 28, 
      regulated: 12, 
      total: 78,
      insight: 'Balanced risk profile — consider policy gates for financial modifications'
    },
    { 
      type: 'Execute Decisions', 
      pii: 52, 
      financial: 41, 
      regulated: 23, 
      total: 116,
      insight: 'Critical exposure — irreversible actions dominate this category'
    },
    { 
      type: 'Notify Decisions', 
      pii: 29, 
      financial: 8, 
      regulated: 5, 
      total: 42,
      insight: 'Lower risk — primarily informational with limited data access'
    }
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', href: '/' },
    { label: 'Decision Posture', href: '/decision-posture' },
    { label: 'Overview', active: true }
  ];

  const handleRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      setLastUpdated(new Date());
    }, 2000);
  };

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleKPIClick = (metric) => {
    setSelectedKPI(selectedKPI?.title === metric?.title ? null : metric);
  };

  const handleRiskTileClick = (tile) => {
    console.log('Risk tile clicked:', tile);
  };

  const handleCardClick = (card) => {
    console.log('Card clicked:', card);
  };

  const handleAssignOwner = (decision) => {
    setShowActionModal({ type: 'assign-owner', decision });
  };

  const handleAddPolicyGate = (decision) => {
    setShowActionModal({ type: 'add-policy', decision });
  };

  const formatLastUpdated = (date) => {
    return date?.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'high': case'Critical':
        return 'text-error bg-error/10 border-error/20';
      case 'medium': case'High':
        return 'text-warning bg-warning/10 border-warning/20';
      case 'low': case'Medium':
        return 'text-success bg-success/10 border-success/20';
      default:
        return 'text-muted-foreground bg-muted border-border';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Decision Posture Overview - Sentry</title>
        <meta name="description" content="Visibility into AI decision authority, policy coverage, and risk exposure" />
      </Helmet>
      <Header />
      <div className="flex">
        <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        <main className={`flex-1 transition-all duration-300 pt-16 ${sidebarCollapsed ? 'ml-20' : 'ml-64'}`}>
          <div className="p-8">
            <Breadcrumb items={breadcrumbItems} />
            
            {/* Page Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  Decision Posture Overview
                </h1>
                <p className="text-muted-foreground">
                  Visibility into AI decision authority, policy coverage, and risk exposure
                </p>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="text-sm text-muted-foreground">
                  Last updated: {formatLastUpdated(lastUpdated)}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  loading={refreshing}
                  iconName="RefreshCw"
                  iconPosition="left"
                >
                  Refresh
                </Button>
                
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => setShowExportPanel(true)}
                  iconName="Download"
                  iconPosition="left"
                >
                  Export
                </Button>
              </div>
            </div>

            {/* Filter Panel */}
            <div className="mb-6">
              <FilterPanel
                onFiltersChange={handleFiltersChange}
                isCollapsed={filtersCollapsed}
                onToggleCollapse={() => setFiltersCollapsed(!filtersCollapsed)}
              />
            </div>

            {/* Decision Risk Posture Summary Strip */}
            <RiskPostureSummary onTileClick={handleRiskTileClick} />

            {/* Security-Focused KPIs */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Critical Risk Indicators</h2>
                  <p className="text-sm text-muted-foreground mt-1">Most critical exposure stems from ungoverned and irreversible decisions</p>
                </div>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <Icon name="Shield" size={16} />
                  <span>Real-time governance metrics</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {keyMetrics?.map((metric, index) => (
                  <MetricsCard
                    key={index}
                    title={metric?.title}
                    value={metric?.value}
                    change={metric?.change}
                    changeType={metric?.changeType}
                    icon={metric?.icon}
                    color={metric?.color}
                    severity={metric?.severity}
                    tier={metric?.tier}
                    description={metric?.description}
                    isSelected={selectedKPI?.title === metric?.title}
                    onClick={() => handleKPIClick(metric)}
                  />
                ))}
              </div>
            </div>

            {/* Decision Authority Status */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Decision Authority Status</h2>
                  <p className="text-sm text-muted-foreground mt-1">Risk concentrates where autonomous workflows lack governance controls</p>
                </div>
                <Button variant="ghost" size="sm" iconName="ExternalLink">
                  View Details
                </Button>
              </div>
              <StatusSummaryCards onCardClick={handleCardClick} />
            </div>

            {/* Security-Relevant Views */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
              {/* Top Ungoverned Decisions */}
              <div className="mb-8">
                <div className="mb-4">
                  <h2 className="text-lg font-semibold text-foreground mb-1">Top Ungoverned Decisions</h2>
                  <p className="text-sm text-muted-foreground mb-2">High-risk decision paths requiring immediate governance action</p>
                  <p className="text-xs text-accent font-medium">Most critical exposure stems from irreversible decisions without policy enforcement.</p>
                </div>
                
                <div className="space-y-4">
                  {topUngovernedDecisions?.map((decision) => (
                    <div
                      key={decision?.id}
                      className="bg-card border-2 border-warning/20 rounded-lg p-5 shadow-subtle hover:shadow-moderate transition-smooth"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold text-foreground">{decision?.workflow}</h3>
                            <span className={`px-2 py-1 text-xs rounded-md border ${getRiskColor(decision?.riskLevel)}`}>
                              {decision?.riskLevel?.toUpperCase()}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                            <div>
                              <p className="text-xs text-muted-foreground">Decision Type</p>
                              <p className="font-medium text-foreground">{decision?.decisionType}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Authority</p>
                              <p className={`font-medium ${
                                decision?.authority === 'Irreversible' ? 'text-warning' : 'text-foreground'
                              }`}>
                                {decision?.authority}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Data Access</p>
                              <p className="font-medium text-foreground">{decision?.dataAccess}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Missing Controls</p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {decision?.missingControls?.map((control, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-0.5 text-xs rounded-md bg-error/10 text-error border border-error/20"
                                  >
                                    {control}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3 pt-3 border-t border-border">
                        <div className="relative group">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={decision?.actionsDisabled}
                            className="opacity-50 cursor-not-allowed"
                          >
                            <Icon name="UserPlus" size={14} className="mr-1" />
                            Assign Owner
                          </Button>
                          <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-10">
                            <div className="bg-popover text-popover-foreground text-xs rounded-md px-3 py-2 shadow-lg border border-border whitespace-nowrap">
                              Available in Control Phase
                            </div>
                          </div>
                        </div>
                        <div className="relative group">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={decision?.actionsDisabled}
                            className="opacity-50 cursor-not-allowed"
                          >
                            <Icon name="Shield" size={14} className="mr-1" />
                            Add Policy Gate
                          </Button>
                          <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-10">
                            <div className="bg-popover text-popover-foreground text-xs rounded-md px-3 py-2 shadow-lg border border-border whitespace-nowrap">
                              Available in Control Phase
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Highest-Risk Decision Paths */}
              <div className="bg-card border border-border rounded-lg p-6 shadow-subtle">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-card-foreground">Highest-Risk Decision Paths</h3>
                    <p className="text-sm text-muted-foreground">Critical decision flows with concentrated risk exposure</p>
                  </div>
                  <Button variant="ghost" size="sm" iconName="ExternalLink">
                    View All
                  </Button>
                </div>
                
                <div className="space-y-3">
                  {highestRiskPaths?.map((path) => {
                    const isCritical = path?.exposure === 'Critical';
                    return (
                      <div
                        key={path?.id}
                        className={`relative p-5 border-2 rounded-lg hover:border-primary/50 transition-smooth ${
                          isCritical ? 'border-error bg-error/5' : 'border-border bg-card'
                        }`}
                      >
                        {/* Left border severity indicator */}
                        <div className={`absolute top-0 left-0 w-1 h-full rounded-l-lg ${
                          path?.exposure === 'Critical' ? 'bg-error' : path?.exposure === 'High' ? 'bg-warning' : 'bg-accent'
                        }`} />
                        
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1 pl-3">
                            <div className="flex items-center space-x-2 mb-2">
                              <Icon name="GitBranch" size={16} className="text-muted-foreground" />
                              <span className={`font-medium ${
                                isCritical ? 'text-base' : 'text-sm'
                              } text-card-foreground`}>
                                {path?.path}
                              </span>
                            </div>
                            <div className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium border ${getRiskColor(path?.exposure)}`}>
                              {path?.exposure} Exposure
                            </div>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-border pl-3">
                          <p className="text-xs text-muted-foreground mb-2">Risk Factors:</p>
                          <div className="flex flex-wrap gap-1 mb-2">
                            {path?.riskFactors?.map((factor, idx) => (
                              <span key={idx} className="px-2 py-0.5 bg-warning/10 text-warning text-xs rounded border border-warning/20">
                                {factor}
                              </span>
                            ))}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Affects <span className="font-medium text-card-foreground">{path?.affectedWorkflows}</span> workflows
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sensitive Data Exposure by Decision Type */}
            <div className="mb-8">
              <div className="bg-card border border-border rounded-lg p-6 shadow-subtle">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-card-foreground">Sensitive Data Exposure by Decision Type</h3>
                    <p className="text-sm text-muted-foreground">Data access patterns reveal where policy constraints are most needed</p>
                  </div>
                  <Button variant="ghost" size="sm" iconName="Download">
                    Export
                  </Button>
                </div>
                
                <div className="space-y-3">
                  {sensitiveDataExposure?.map((item, index) => (
                    <div key={index} className="p-4 border border-border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-card-foreground">{item?.type}</span>
                        <span className="text-lg font-bold text-card-foreground">{item?.total}</span>
                      </div>
                      
                      {/* Risk Narrative Insight */}
                      <div className="mb-3 p-2 bg-muted/30 rounded border border-border">
                        <p className="text-xs text-muted-foreground italic">
                          <Icon name="Info" size={12} className="inline mr-1" />
                          {item?.insight}
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 text-xs">
                        <div className="text-center p-2 bg-error/5 rounded border border-error/20">
                          <div className="text-error font-bold text-lg">{item?.pii}</div>
                          <div className="text-muted-foreground">PII</div>
                        </div>
                        <div className="text-center p-2 bg-warning/5 rounded border border-warning/20">
                          <div className="text-warning font-bold text-lg">{item?.financial}</div>
                          <div className="text-muted-foreground">Financial</div>
                        </div>
                        <div className="text-center p-2 bg-accent/5 rounded border border-accent/20">
                          <div className="text-accent font-bold text-lg">{item?.regulated}</div>
                          <div className="text-muted-foreground">Regulated</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Data Integration Status - Reframed */}
            <div className="bg-card border border-border rounded-lg p-6 shadow-subtle">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-card-foreground">Governance Data Sources</h3>
                  <p className="text-sm text-muted-foreground">Operational health of governance data collection systems</p>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
                  <span className="text-sm text-success font-medium">Live</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-center space-x-3 p-3 bg-success/5 rounded-lg border border-success/20">
                  <Icon name="Database" size={20} className="text-success" />
                  <div>
                    <div className="font-medium text-card-foreground">Decision Inventory</div>
                    <div className="text-sm text-success">Fully operational • Synced 2 min ago</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-success/5 rounded-lg border border-success/20">
                  <Icon name="Shield" size={20} className="text-success" />
                  <div>
                    <div className="font-medium text-card-foreground">Policy Engine</div>
                    <div className="text-sm text-success">Fully operational • Synced 5 min ago</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-warning/5 rounded-lg border border-warning/20">
                  <Icon name="Activity" size={20} className="text-warning" />
                  <div>
                    <div className="font-medium text-card-foreground">Activity Stream</div>
                    <div className="text-sm text-warning">Missing audit trail connector • Last sync: 1 hour ago</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Export Panel */}
            <ExportPanel
              isOpen={showExportPanel}
              onClose={() => setShowExportPanel(false)}
            />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AssetAnalyticsDashboard;