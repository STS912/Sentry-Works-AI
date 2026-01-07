import React from 'react';
import Icon from '../../../components/AppIcon';

const AuthorityMatrix = () => {
  const workflows = [
    'Customer Onboarding',
    'Payment Authorization',
    'Document Classification',
    'Access Grant',
    'Invoice Processing'
  ];

  const privileges = [
    { name: 'CRM Access', category: 'tool' },
    { name: 'Payment API', category: 'tool' },
    { name: 'Database Write', category: 'tool' },
    { name: 'PII Data', category: 'data' },
    { name: 'Financial Data', category: 'data' },
    { name: 'Regulated Data', category: 'data' }
  ];

  const matrix = [
    ['allowed', 'disallowed', 'allowed', 'allowed', 'allowed', 'disallowed'],
    ['disallowed', 'allowed', 'allowed', 'disallowed', 'allowed', 'allowed'],
    ['allowed', 'disallowed', 'allowed', 'unknown', 'disallowed', 'disallowed'],
    ['allowed', 'disallowed', 'allowed', 'allowed', 'disallowed', 'allowed'],
    ['allowed', 'allowed', 'allowed', 'disallowed', 'allowed', 'disallowed']
  ];

  const getCellColor = (status) => {
    switch (status) {
      case 'allowed':
        return 'bg-success/10 hover:bg-success/20 border-success/20';
      case 'disallowed':
        return 'bg-muted hover:bg-muted/80 border-border';
      case 'unknown':
        return 'bg-warning/10 hover:bg-warning/20 border-warning/20';
      default:
        return 'bg-muted hover:bg-muted/80 border-border';
    }
  };

  const getCellIcon = (status) => {
    switch (status) {
      case 'allowed':
        return 'Check';
      case 'disallowed':
        return 'X';
      case 'unknown':
        return 'HelpCircle';
      default:
        return 'Minus';
    }
  };

  const isHighRisk = (workflowIdx, privilegeIdx) => {
    const privilege = privileges?.[privilegeIdx];
    const status = matrix?.[workflowIdx]?.[privilegeIdx];
    return privilege?.category === 'data' && privilege?.name?.includes('Regulated') && status === 'allowed';
  };

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Authority Matrix</h3>
        <p className="text-sm text-muted-foreground mt-1">Decision authority and data access permissions</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="sticky left-0 bg-card border border-border p-3 text-left text-sm font-medium text-muted-foreground min-w-[200px]">
                Workflow / Privilege
              </th>
              {privileges?.map((privilege, idx) => (
                <th key={idx} className="border border-border p-3 text-center text-sm font-medium text-muted-foreground min-w-[120px]">
                  <div className="flex flex-col items-center space-y-1">
                    <Icon
                      name={privilege?.category === 'tool' ? 'Wrench' : 'Database'}
                      size={16}
                      className="text-muted-foreground"
                    />
                    <span>{privilege?.name}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {workflows?.map((workflow, workflowIdx) => (
              <tr key={workflowIdx}>
                <td className="sticky left-0 bg-card border border-border p-3 text-sm font-medium text-foreground">
                  {workflow}
                </td>
                {privileges?.map((privilege, privilegeIdx) => {
                  const status = matrix?.[workflowIdx]?.[privilegeIdx];
                  const highRisk = isHighRisk(workflowIdx, privilegeIdx);
                  return (
                    <td
                      key={privilegeIdx}
                      className={`border border-border p-3 text-center transition-smooth cursor-pointer ${
                        getCellColor(status)
                      } ${highRisk ? 'ring-2 ring-warning' : ''}`}
                      title={highRisk ? 'High-risk authority combination' : status}
                    >
                      <div className="flex items-center justify-center">
                        <Icon
                          name={getCellIcon(status)}
                          size={18}
                          className={`${
                            status === 'allowed' ?'text-success'
                              : status === 'unknown' ?'text-warning' :'text-muted-foreground'
                          }`}
                        />
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex items-center space-x-3 p-3 bg-success/10 border border-success/20 rounded-lg">
          <Icon name="Check" size={20} className="text-success" />
          <div>
            <p className="text-sm font-medium text-success">Allowed</p>
            <p className="text-xs text-muted-foreground">Authority granted</p>
          </div>
        </div>
        <div className="flex items-center space-x-3 p-3 bg-muted border border-border rounded-lg">
          <Icon name="X" size={20} className="text-muted-foreground" />
          <div>
            <p className="text-sm font-medium text-foreground">Disallowed</p>
            <p className="text-xs text-muted-foreground">Authority denied</p>
          </div>
        </div>
        <div className="flex items-center space-x-3 p-3 bg-warning/10 border border-warning/20 rounded-lg">
          <Icon name="HelpCircle" size={20} className="text-warning" />
          <div>
            <p className="text-sm font-medium text-warning">Unknown</p>
            <p className="text-xs text-muted-foreground">Ungoverned authority</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthorityMatrix;