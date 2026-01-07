import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import MetricsCard from './components/MetricsCard';
import DecisionInventoryTable from './components/DecisionInventoryTable';
import DecisionGraph from './components/DecisionGraph';
import AuthorityMatrix from './components/AuthorityMatrix';
import TopExposures from './components/TopExposures';
import DecisionPathDetail from './components/DecisionPathDetail';

const DecisionPostureDashboard = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedDecision, setSelectedDecision] = useState(null);
  const [showDetailPanel, setShowDetailPanel] = useState(false);
  const [activeView, setActiveView] = useState('overview');

  const keyMetrics = [
    {
      title: 'Total Decisions',
      value: '1,247',
      change: '+8.2%',
      changeType: 'increase',
      icon: 'GitBranch',
      color: 'primary'
    },
    {
      title: 'Active Flows',
      value: '89',
      change: '+3',
      changeType: 'increase',
      icon: 'Activity',
      color: 'success'
    },
    {
      title: 'Ungoverned',
      value: '34',
      change: '-12%',
      changeType: 'decrease',
      icon: 'AlertCircle',
      color: 'warning'
    },
    {
      title: 'High Risk',
      value: '12',
      change: 'stable',
      changeType: 'neutral',
      icon: 'Shield',
      color: 'accent'
    }
  ];

  const handleDecisionClick = (decision) => {
    setSelectedDecision(decision);
    setShowDetailPanel(true);
  };

  const handleCloseDetail = () => {
    setShowDetailPanel(false);
    setSelectedDecision(null);
  };

  const breadcrumbItems = [
    { label: 'Decision Posture', path: '/decision-posture-dashboard' }
  ];

  return (
    <>
      <Helmet>
        <title>Decision Posture - Sentry</title>
      </Helmet>
      
      <div className="min-h-screen bg-background">
        <Header />
        <Sidebar isCollapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} />
        
        <main className={`pt-16 transition-layout ${
          sidebarCollapsed ? 'lg:pl-16' : 'lg:pl-72'
        }`}>
          <div className="p-6">
            <Breadcrumb items={breadcrumbItems} />
            
            <div className="mt-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-foreground">Decision Posture</h1>
                  <p className="text-muted-foreground mt-1">Comprehensive visibility into AI decision infrastructure</p>
                </div>
                <div className="flex items-center space-x-3">
                  <Button variant="outline" iconName="RefreshCw" size="sm">
                    Refresh
                  </Button>
                  <Button variant="outline" iconName="Download" size="sm">
                    Export
                  </Button>
                </div>
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {keyMetrics?.map((metric, index) => (
                  <MetricsCard key={index} {...metric} />
                ))}
              </div>

              {/* View Tabs */}
              <div className="bg-card border border-border rounded-lg mb-6">
                <div className="flex border-b border-border">
                  <button
                    onClick={() => setActiveView('overview')}
                    className={`px-6 py-3 text-sm font-medium transition-smooth ${
                      activeView === 'overview' ?'text-primary border-b-2 border-primary' :'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Icon name="LayoutDashboard" size={16} />
                      <span>Inventory</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveView('graph')}
                    className={`px-6 py-3 text-sm font-medium transition-smooth ${
                      activeView === 'graph' ?'text-primary border-b-2 border-primary' :'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Icon name="Network" size={16} />
                      <span>Decision Graph</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveView('matrix')}
                    className={`px-6 py-3 text-sm font-medium transition-smooth ${
                      activeView === 'matrix' ?'text-primary border-b-2 border-primary' :'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Icon name="Grid" size={16} />
                      <span>Authority Matrix</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveView('exposures')}
                    className={`px-6 py-3 text-sm font-medium transition-smooth ${
                      activeView === 'exposures' ?'text-primary border-b-2 border-primary' :'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Icon name="AlertTriangle" size={16} />
                      <span>Top Exposures</span>
                    </div>
                  </button>
                </div>

                <div className="p-6">
                  {activeView === 'overview' && (
                    <DecisionInventoryTable onDecisionClick={handleDecisionClick} />
                  )}
                  {activeView === 'graph' && (
                    <DecisionGraph onNodeClick={handleDecisionClick} />
                  )}
                  {activeView === 'matrix' && (
                    <AuthorityMatrix />
                  )}
                  {activeView === 'exposures' && (
                    <TopExposures onExposureClick={handleDecisionClick} />
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Right-side Detail Panel */}
        {showDetailPanel && (
          <DecisionPathDetail
            decision={selectedDecision}
            isOpen={showDetailPanel}
            onClose={handleCloseDetail}
          />
        )}
      </div>
    </>
  );
};

export default DecisionPostureDashboard;