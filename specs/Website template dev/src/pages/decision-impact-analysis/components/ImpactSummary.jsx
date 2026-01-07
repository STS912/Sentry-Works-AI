import React from 'react';
import Icon from '../../../components/AppIcon';
import MetricsCard from '../../decision-posture-dashboard/components/MetricsCard';

const ImpactSummary = () => {
  const kpiMetrics = [
    {
      title: 'Total Decisions Observed',
      value: '12,847',
      change: '+15.3%',
      changeType: 'increase',
      icon: 'Activity',
      color: 'primary'
    },
    {
      title: 'Ungoverned Decisions',
      value: '8.2%',
      change: '-2.1%',
      changeType: 'decrease',
      icon: 'AlertCircle',
      color: 'warning'
    },
    {
      title: 'Sensitive Data Touched',
      value: '34.7%',
      change: '+3.4%',
      changeType: 'increase',
      icon: 'Database',
      color: 'accent'
    },
    {
      title: 'Irreversible Decisions',
      value: '12.1%',
      change: 'stable',
      changeType: 'neutral',
      icon: 'Shield',
      color: 'success'
    }
  ];

  const trendData = [
    { period: 'Last 7 days', decisions: 2847, ungoverned: 234, sensitive: 987, irreversible: 344 },
    { period: 'Last 30 days', decisions: 12847, ungoverned: 1053, sensitive: 4458, irreversible: 1554 },
    { period: 'Last 90 days', decisions: 38541, ungoverned: 3162, sensitive: 13375, irreversible: 4663 }
  ];

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Executive Impact Summary</h3>
        <p className="text-sm text-muted-foreground mt-1">Quantified decision impact and trend analysis</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {kpiMetrics?.map((metric, index) => (
          <MetricsCard key={index} {...metric} />
        ))}
      </div>

      {/* Trend Analysis */}
      <div className="bg-card border border-border rounded-lg p-6 mb-6">
        <h4 className="text-md font-semibold text-foreground mb-4">Trend Analysis</h4>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Period</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Total Decisions</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Ungoverned</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Sensitive Data</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Irreversible</th>
              </tr>
            </thead>
            <tbody>
              {trendData?.map((row, idx) => (
                <tr key={idx} className="border-b border-border last:border-b-0">
                  <td className="py-3 px-4 text-sm font-medium text-foreground">{row?.period}</td>
                  <td className="py-3 px-4 text-sm text-right text-foreground">{row?.decisions?.toLocaleString()}</td>
                  <td className="py-3 px-4 text-sm text-right text-warning">{row?.ungoverned?.toLocaleString()}</td>
                  <td className="py-3 px-4 text-sm text-right text-accent">{row?.sensitive?.toLocaleString()}</td>
                  <td className="py-3 px-4 text-sm text-right text-foreground">{row?.irreversible?.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Impact Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-lg p-6">
          <h4 className="text-md font-semibold text-foreground mb-4 flex items-center space-x-2">
            <Icon name="TrendingUp" size={18} className="text-success" />
            <span>Positive Trends</span>
          </h4>
          <ul className="space-y-3">
            <li className="flex items-start space-x-3">
              <Icon name="Check" size={16} className="text-success mt-1" />
              <div>
                <p className="text-sm font-medium text-foreground">Governance Coverage Improving</p>
                <p className="text-xs text-muted-foreground">2.1% reduction in ungoverned decisions</p>
              </div>
            </li>
            <li className="flex items-start space-x-3">
              <Icon name="Check" size={16} className="text-success mt-1" />
              <div>
                <p className="text-sm font-medium text-foreground">Stable Irreversible Decision Rate</p>
                <p className="text-xs text-muted-foreground">Maintained at 12.1% over 30 days</p>
              </div>
            </li>
          </ul>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <h4 className="text-md font-semibold text-foreground mb-4 flex items-center space-x-2">
            <Icon name="AlertTriangle" size={18} className="text-warning" />
            <span>Areas of Concern</span>
          </h4>
          <ul className="space-y-3">
            <li className="flex items-start space-x-3">
              <Icon name="AlertCircle" size={16} className="text-warning mt-1" />
              <div>
                <p className="text-sm font-medium text-foreground">Increased Sensitive Data Access</p>
                <p className="text-xs text-muted-foreground">3.4% increase in decisions touching sensitive data</p>
              </div>
            </li>
            <li className="flex items-start space-x-3">
              <Icon name="AlertCircle" size={16} className="text-warning mt-1" />
              <div>
                <p className="text-sm font-medium text-foreground">Decision Volume Growth</p>
                <p className="text-xs text-muted-foreground">15.3% increase requires capacity planning</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ImpactSummary;