import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import ActivityStream from './components/ActivityStream';
import ImpactSummary from './components/ImpactSummary';
import InvestigationWorkspace from './components/InvestigationWorkspace';
import DecisionTimeline from './components/DecisionTimeline';

const DecisionImpactAnalysis = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('activity');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const handleEventClick = (event) => {
    setSelectedEvent(event);
    setActiveTab('investigation');
  };

  const breadcrumbItems = [
    { label: 'Decision Impact', path: '/decision-impact-analysis' }
  ];

  return (
    <>
      <Helmet>
        <title>Decision Impact Analysis - Sentry</title>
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
                  <h1 className="text-3xl font-bold text-foreground">Decision Impact Analysis</h1>
                  <p className="text-muted-foreground mt-1">Comprehensive impact assessment and incident investigation</p>
                </div>
                <div className="flex items-center space-x-3">
                  <Button variant="outline" iconName="Filter" size="sm">
                    Filters
                  </Button>
                  <Button variant="outline" iconName="Download" size="sm">
                    Export Report
                  </Button>
                </div>
              </div>

              {/* Tab Navigation */}
              <div className="bg-card border border-border rounded-lg mb-6">
                <div className="flex border-b border-border">
                  <button
                    onClick={() => setActiveTab('activity')}
                    className={`px-6 py-3 text-sm font-medium transition-smooth ${
                      activeTab === 'activity' ?'text-primary border-b-2 border-primary' :'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Icon name="Activity" size={16} />
                      <span>Activity Stream</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('summary')}
                    className={`px-6 py-3 text-sm font-medium transition-smooth ${
                      activeTab === 'summary' ?'text-primary border-b-2 border-primary' :'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Icon name="BarChart3" size={16} />
                      <span>Impact Summary</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('investigation')}
                    className={`px-6 py-3 text-sm font-medium transition-smooth ${
                      activeTab === 'investigation' ?'text-primary border-b-2 border-primary' :'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Icon name="Search" size={16} />
                      <span>Investigations</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('timeline')}
                    className={`px-6 py-3 text-sm font-medium transition-smooth ${
                      activeTab === 'timeline' ?'text-primary border-b-2 border-primary' :'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Icon name="Clock" size={16} />
                      <span>Decision Timeline</span>
                    </div>
                  </button>
                </div>

                <div className="p-6">
                  {activeTab === 'activity' && (
                    <ActivityStream onEventClick={handleEventClick} />
                  )}
                  {activeTab === 'summary' && (
                    <ImpactSummary />
                  )}
                  {activeTab === 'investigation' && (
                    <InvestigationWorkspace selectedEvent={selectedEvent} />
                  )}
                  {activeTab === 'timeline' && (
                    <DecisionTimeline />
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default DecisionImpactAnalysis;