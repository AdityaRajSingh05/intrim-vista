import { useState, useEffect } from 'react';
import { FiShield, FiAlertCircle, FiCheckCircle, FiTrendingUp } from 'react-icons/fi';

import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import SidebarToggle from '../../components/SidebarToggle';
import { getPolicies } from '../../services/governanceApi';
import { getViolations, getAuditLogs } from '../../services/complianceApi';

function ComplianceDashboard() {
    const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 1024);
    const [searchQuery, setSearchQuery] = useState('');
    const [stats, setStats] = useState({
        totalPolicies: 0,
        activePolicies: 0,
        totalViolations: 0,
        complianceRate: 0
    });
    const [activities, setActivities] = useState([]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Fetch all required data in parallel
                const [policiesRes, violationsRes, auditLogsRes] = await Promise.all([
                    getPolicies(), // Changed from getPolicyStats to calculate correctly here
                    getViolations(),
                    getAuditLogs()
                ]);

                // 1. Update Stats
                const policies = policiesRes.data;
                const violations = violationsRes.data;
                const auditLogs = auditLogsRes.data;

                const totalPolicies = policies.length;
                const activePolicies = policies.filter(p => p.status === 'Active').length;

                // Identify unique policies that have open violations
                const policiesWithOpenViolations = new Set(
                    violations.filter(v => v.status === 'Open').map(v => v.policyId)
                );

                // Compliance Rate = Percentage of active policies without open violations
                // If no active policies, default to 100%
                let complianceRate = 100;
                if (activePolicies > 0) {
                    const compliantPolicies = activePolicies - policiesWithOpenViolations.size;
                    complianceRate = ((compliantPolicies / activePolicies) * 100).toFixed(1);
                }

                setStats({
                    totalPolicies,
                    activePolicies,
                    totalViolations: violations.length,
                    complianceRate
                });

                // 2. Build Recent Activity
                const formatTime = (isoString) => {
                    if (!isoString) return '';
                    const date = new Date(isoString);
                    // Format: Jan 20 2026 15:36:45
                    return date.toLocaleString('en-US', {
                        month: 'short',
                        day: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                        hour12: false
                    }).replace(/,/g, '');
                };

                const getActionTitle = (action) => {
                    const map = {
                        'Created Dataset': 'Dataset Registration',
                        'Updated Dataset': 'Dataset Metadata Update',
                        'Deleted Dataset': 'Dataset Removal',
                        'User Login': 'System Access',
                        'Created Policy': 'Policy Enactment'
                    };
                    return map[action] || action;
                };

                // Merge Violations and Audit Logs
                const violationActivities = violations.map(v => ({
                    id: `viol-${v.id}`,
                    type: 'violation',
                    icon: 'alert',
                    iconColor: 'text-red-600',
                    title: 'Compliance Violation Detected',
                    description: `${v.policyName} - ${v.violationType}`,
                    rawTime: new Date(v.timestamp).getTime(),
                    time: formatTime(v.timestamp)
                }));

                const auditActivities = auditLogs.map(log => ({
                    id: `audit-${log.id || Math.random()}`,
                    type: 'audit',
                    icon: 'shield',
                    iconColor: 'text-blue-600', // Professional blue
                    title: getActionTitle(log.action),
                    description: `${log.user} • ${log.resource}`,
                    rawTime: new Date(log.timestamp).getTime() || Date.now(),
                    time: formatTime(log.timestamp)
                }));

                const allActivities = [...violationActivities, ...auditActivities]
                    .sort((a, b) => b.rawTime - a.rawTime)
                    .slice(0, 5);

                setActivities(allActivities);

            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            }
        };

        fetchDashboardData();
    }, []);

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
    const closeSidebar = () => setSidebarOpen(false);

    const metrics = [
        {
            icon: <FiShield size={24} />,
            value: stats.totalPolicies,
            label: 'Total Policies',
            colorClass: 'blue'
        },
        {
            icon: <FiCheckCircle size={24} />,
            value: stats.activePolicies,
            label: 'Active Policies',
            colorClass: 'yellow'
        },
        {
            icon: <FiAlertCircle size={24} />,
            value: stats.totalViolations,
            label: 'Total Violations',
            colorClass: 'purple'
        },
        {
            icon: <FiTrendingUp size={24} />,
            value: `${stats.complianceRate}%`,
            label: 'Compliance Rate',
            colorClass: 'blue'
        }
    ];

    return (
        <div className="flex min-h-screen">
            {/* Sidebar */}
            <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />

            {/* Main Content */}
            <main className="flex-1 min-w-0 overflow-x-hidden bg-background">
                {/* Header with Toggle */}
                <header className="header-with-toggle">
                    <SidebarToggle isOpen={sidebarOpen} onToggle={toggleSidebar} />
                    <Header
                        searchValue={searchQuery}
                        onSearchChange={(e) => setSearchQuery(e.target.value)}
                        searchPlaceholder="Search recent activity..."
                    />
                </header>

                {/* Content Area */}
                <div className="p-4 sm:p-6">
                    {/* Page Title */}
                    <div className="mb-4 sm:mb-6">
                        <h1 className="text-xl sm:text-2xl font-bold text-foreground">
                            Compliance Dashboard
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Monitor governance policies and compliance metrics
                        </p>
                    </div>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
                        {metrics.map((metric, index) => (
                            <div key={index} className="metric-card">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <p className="text-sm text-muted-foreground mb-2">{metric.label}</p>
                                        <p className="text-3xl font-bold text-foreground">{metric.value}</p>
                                    </div>
                                    <div className={`metric-icon ${metric.colorClass}`}>
                                        {metric.icon}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-card rounded-lg p-6 shadow-sm">
                        <h2 className="text-lg font-semibold text-foreground mb-4">
                            Recent Activity
                        </h2>
                        <div className="space-y-3">
                            {activities.length === 0 ? (
                                <p className="text-center text-muted-foreground py-8">
                                    No recent activity
                                </p>
                            ) : (
                                activities.map((activity) => {
                                    const IconComponent = activity.icon === 'alert' ? FiAlertCircle :
                                        activity.icon === 'check' ? FiCheckCircle : FiShield;

                                    return (
                                        <div key={activity.id} className="flex items-center gap-3 p-3 bg-background rounded-md">
                                            <IconComponent className={activity.iconColor} size={20} />
                                            <div className="flex-1">
                                                <p className="text-sm font-medium text-foreground">{activity.title}</p>
                                                <p className="text-xs text-muted-foreground">{activity.description}</p>
                                            </div>
                                            <span className="text-xs text-muted-foreground">{activity.time}</span>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default ComplianceDashboard;
