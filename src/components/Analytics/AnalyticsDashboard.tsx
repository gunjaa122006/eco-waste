import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { TrendingUp, AlertTriangle, Clock, CheckCircle, Users, FileText } from 'lucide-react';
import { mockApi, Complaint } from '@/lib/mockApi';

interface AnalyticsData {
  totalComplaints: number;
  pendingComplaints: number;
  resolvedComplaints: number;
  highPriorityComplaints: number;
  complaintsThisMonth: number;
  resolutionRate: number;
}

const AnalyticsDashboard: React.FC = () => {
  const { t } = useTranslation();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    loadAnalyticsData();
  }, []);

  const loadAnalyticsData = async () => {
    try {
      const response = await mockApi.getComplaints();
      if (response.success) {
        const complaintsData = response.complaints;
        setComplaints(complaintsData);
        
        // Calculate analytics
        const totalComplaints = complaintsData.length;
        const pendingComplaints = complaintsData.filter(c => c.status === 'pending').length;
        const resolvedComplaints = complaintsData.filter(c => c.status === 'completed').length;
        const highPriorityComplaints = complaintsData.filter(c => c.priority === 'high').length;
        
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const complaintsThisMonth = complaintsData.filter(c => {
          const complaintDate = new Date(c.createdAt);
          return complaintDate.getMonth() === currentMonth && complaintDate.getFullYear() === currentYear;
        }).length;
        
        const resolutionRate = totalComplaints > 0 ? (resolvedComplaints / totalComplaints) * 100 : 0;
        
        setAnalytics({
          totalComplaints,
          pendingComplaints,
          resolvedComplaints,
          highPriorityComplaints,
          complaintsThisMonth,
          resolutionRate,
        });
      }
    } catch (error) {
      console.error('Failed to load analytics data:', error);
    }
  };

  // Prepare chart data
  const statusChartData = analytics ? [
    { name: t('complaints.pending'), value: analytics.pendingComplaints, color: '#f59e0b' },
    { name: t('complaints.assigned'), value: complaints.filter(c => c.status === 'assigned').length, color: '#3b82f6' },
    { name: t('complaints.resolved'), value: analytics.resolvedComplaints, color: '#10b981' },
  ] : [];

  const priorityChartData = analytics ? [
    { name: t('complaints.high'), value: complaints.filter(c => c.priority === 'high').length, color: '#ef4444' },
    { name: t('complaints.medium'), value: complaints.filter(c => c.priority === 'medium').length, color: '#f59e0b' },
    { name: t('complaints.low'), value: complaints.filter(c => c.priority === 'low').length, color: '#10b981' },
  ] : [];

  // Monthly trend data (mock data for demonstration)
  const monthlyTrendData = [
    { month: 'Jan', complaints: 12 },
    { month: 'Feb', complaints: 19 },
    { month: 'Mar', complaints: 15 },
    { month: 'Apr', complaints: 22 },
    { month: 'May', complaints: 18 },
    { month: 'Jun', complaints: 25 },
  ];

  if (!analytics) {
    return <div className="flex items-center justify-center p-8">Loading analytics...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Analytics Dashboard</h2>
        <div className="text-sm text-muted-foreground">
          Updated {new Date().toLocaleDateString()}
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Complaints</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalComplaints}</div>
            <p className="text-xs text-muted-foreground">
              +{analytics.complaintsThisMonth} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{analytics.pendingComplaints}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting action
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Priority</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{analytics.highPriorityComplaints}</div>
            <p className="text-xs text-muted-foreground">
              Need immediate attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolution Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{analytics.resolutionRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Successfully resolved
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Complaint Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusChartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {statusChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Priority Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Priority Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={priorityChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Monthly Complaint Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="complaints" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={{ fill: '#3b82f6' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsDashboard;