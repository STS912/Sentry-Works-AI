import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';
import IntegrationCard from './components/IntegrationCard';
import IntegrationDetailPanel from './components/IntegrationDetailPanel';
import IntegrationHealthDashboard from './components/IntegrationHealthDashboard';
import APIManagementConsole from './components/APIManagementConsole';

const SecurityIntegrationsHub = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('active');
  const [selectedIntegration, setSelectedIntegration] = useState(null);
  const [showDetailPanel, setShowDetailPanel] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  const integrations = [
    {
      id: 1,
      name: 'Splunk Enterprise',
      category: 'SIEM',
      status: 'active',
      health: 'healthy',
      lastSync: '2 minutes ago',
      dataFlow: 'bidirectional',
      eventsProcessed: 45230,
      syncFrequency: 'Real-time',
      uptime: 99.8,
      description: 'Security information and event management platform'
    },
    {
      id: 2,
      name: 'Azure Sentinel',
      category: 'SIEM',
      status: 'active',
      health: 'healthy',
      lastSync: '5 minutes ago',
      dataFlow: 'bidirectional',
      eventsProcessed: 38920,
      syncFrequency: 'Real-time',
      uptime: 99.9,
      description: 'Cloud-native SIEM and SOAR solution'
    },
    {
      id: 3,
      name: 'Okta Identity',
      category: 'Identity Provider',
      status: 'active',
      health: 'healthy',
      lastSync: '1 minute ago',
      dataFlow: 'inbound',
      eventsProcessed: 12450,
      syncFrequency: 'Every 5 minutes',
      uptime: 99.95,
      description: 'Enterprise identity and access management'
    },
    {
      id: 4,
      name: 'Salesforce CRM',
      category: 'Business System',
      status: 'active',
      health: 'warning',
      lastSync: '15 minutes ago',
      dataFlow: 'bidirectional',
      eventsProcessed: 8340,
      syncFrequency: 'Every 15 minutes',
      uptime: 98.5,
      description: 'Customer relationship management platform'
    },
    {
      id: 5,
      name: 'QRadar SIEM',
      category: 'SIEM',
      status: 'active',
      health: 'healthy',
      lastSync: '3 minutes ago',
      dataFlow: 'bidirectional',
      eventsProcessed: 52100,
      syncFrequency: 'Real-time',
      uptime: 99.7,
      description: 'IBM security intelligence platform'
    },
    {
      id: 6,
      name: 'Tableau Analytics',
      category: 'Business Intelligence',
      status: 'active',
      health: 'healthy',
      lastSync: '10 minutes ago',
      dataFlow: 'outbound',
      eventsProcessed: 3200,
      syncFrequency: 'Every 30 minutes',
      uptime: 99.6,
      description: 'Visual analytics and business intelligence'
    },
    {
      id: 7,
      name: 'ServiceNow ITSM',
      category: 'Workflow Platform',
      status: 'active',
      health: 'healthy',
      lastSync: '7 minutes ago',
      dataFlow: 'bidirectional',
      eventsProcessed: 15670,
      syncFrequency: 'Every 10 minutes',
      uptime: 99.4,
      description: 'IT service management platform'
    },
    {
      id: 8,
      name: 'Slack Workspace',
      category: 'Collaboration',
      status: 'active',
      health: 'healthy',
      lastSync: '1 minute ago',
      dataFlow: 'outbound',
      eventsProcessed: 2890,
      syncFrequency: 'Real-time',
      uptime: 99.9,
      description: 'Team collaboration and messaging'
    }
  ];

  const availableIntegrations = [
    {
      id: 'palo-alto',
      name: 'Palo Alto Networks',
      category: 'Firewall',
      description: 'Next-generation firewall integration',
      icon: 'Shield'
    },
    {
      id: 'crowdstrike',
      name: 'CrowdStrike Falcon',
      category: 'Endpoint Security',
      description: 'Endpoint detection and response',
      icon: 'Laptop'
    },
    {
      id: 'aws-security',
      name: 'AWS Security Hub',
      category: 'Cloud Security',
      description: 'AWS security findings aggregation',
      icon: 'Cloud'
    },
    {
      id: 'jira',
      name: 'Jira Software',
      category: 'Project Management',
      description: 'Issue tracking and project management',
      icon: 'Trello'
    }
  ];

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'SIEM', label: 'SIEM' },
    { value: 'Identity Provider', label: 'Identity Provider' },
    { value: 'Business System', label: 'Business Systems' },
    { value: 'Business Intelligence', label: 'Business Intelligence' },
    { value: 'Workflow Platform', label: 'Workflow Platforms' },
    { value: 'Collaboration', label: 'Collaboration' }
  ];

  const filteredIntegrations = integrations?.filter(integration => {
    const matchesSearch = integration?.name?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
                         integration?.description?.toLowerCase()?.includes(searchQuery?.toLowerCase());
    const matchesCategory = filterCategory === 'all' || integration?.category === filterCategory;
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'active' && integration?.status === 'active') ||
                      (activeTab === 'available' && integration?.status === 'available');
    return matchesSearch && matchesCategory && matchesTab;
  });

  const handleIntegrationClick = (integration) => {
    setSelectedIntegration(integration);
    setShowDetailPanel(true);
  };

  const handleTestConnection = (integrationId) => {
    console.log('Testing connection for:', integrationId);
  };

  const handleConfigureIntegration = (integrationId) => {
    console.log('Configuring integration:', integrationId);
  };

  const breadcrumbItems = [
    { label: 'Shared', path: '#' },
    { label: 'Integrations', path: '/security-integrations-hub' }
  ];

  return (
    <>
      <Helmet>
        <title>Security Integrations Hub - Sentry</title>
      </Helmet>
      
      <div className="min-h-screen bg-background">
        <Header />
        <Sidebar 
          isCollapsed={sidebarCollapsed} 
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} 
        />
        
        <main className={`pt-16 transition-layout ${
          sidebarCollapsed ? 'ml-16' : 'ml-72'
        }`}>
          <div className="p-8">
            {/* Breadcrumb */}
            <Breadcrumb items={breadcrumbItems} />
            
            {/* Page Header */}
            <div className="flex items-center justify-between mb-8 mt-4">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Security Integrations Hub</h1>
                <p className="text-muted-foreground mt-2">
                  Centralized management for enterprise security tools and business systems
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <Button variant="outline" onClick={() => setActiveTab('api')}>
                  <Icon name="Code" size={16} className="mr-2" />
                  API Console
                </Button>
                <Button>
                  <Icon name="Plus" size={16} className="mr-2" />
                  Add Integration
                </Button>
              </div>
            </div>

            {/* Integration Health Dashboard */}
            <IntegrationHealthDashboard integrations={integrations} />

            {/* Tabs */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2 bg-muted p-1 rounded-lg">
                <button
                  onClick={() => setActiveTab('active')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-smooth ${
                    activeTab === 'active' ?'bg-card text-foreground shadow-subtle' :'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Active Integrations
                </button>
                <button
                  onClick={() => setActiveTab('available')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-smooth ${
                    activeTab === 'available' ?'bg-card text-foreground shadow-subtle' :'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Available Integrations
                </button>
                <button
                  onClick={() => setActiveTab('api')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-smooth ${
                    activeTab === 'api' ?'bg-card text-foreground shadow-subtle' :'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  API Management
                </button>
              </div>

              {/* Search and Filter */}
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Icon 
                    name="Search" 
                    size={18} 
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" 
                  />
                  <input
                    type="search"
                    placeholder="Search integrations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e?.target?.value)}
                    className="pl-10 pr-4 py-2 border border-border rounded-md bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e?.target?.value)}
                  className="px-4 py-2 border border-border rounded-md bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {categories?.map(cat => (
                    <option key={cat?.value} value={cat?.value}>{cat?.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Content Area */}
            {activeTab === 'api' ? (
              <APIManagementConsole />
            ) : activeTab === 'available' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {availableIntegrations?.map(integration => (
                  <div
                    key={integration?.id}
                    className="bg-card rounded-lg border border-border p-6 hover:shadow-moderate transition-smooth cursor-pointer"
                    onClick={() => handleConfigureIntegration(integration?.id)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Icon name={integration?.icon} size={24} className="text-primary" />
                      </div>
                      <Button variant="ghost" size="sm">
                        <Icon name="Plus" size={16} />
                      </Button>
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">{integration?.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{integration?.description}</p>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground">
                      {integration?.category}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredIntegrations?.map(integration => (
                  <IntegrationCard
                    key={integration?.id}
                    integration={integration}
                    onClick={() => handleIntegrationClick(integration)}
                    onTestConnection={() => handleTestConnection(integration?.id)}
                  />
                ))}
              </div>
            )}

            {filteredIntegrations?.length === 0 && activeTab !== 'api' && activeTab !== 'available' && (
              <div className="text-center py-12">
                <Icon name="Inbox" size={48} className="text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No integrations found matching your criteria</p>
              </div>
            )}
          </div>
        </main>

        {/* Integration Detail Panel */}
        <IntegrationDetailPanel
          integration={selectedIntegration}
          isOpen={showDetailPanel}
          onClose={() => setShowDetailPanel(false)}
        />
      </div>
    </>
  );
};

export default SecurityIntegrationsHub;