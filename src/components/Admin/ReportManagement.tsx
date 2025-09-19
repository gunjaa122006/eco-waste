import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Calendar, User, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Report {
  id: number;
  complaintId: number;
  userId: number;
  description: string;
  status: string;
  createdAt: string;
}

const ReportManagement: React.FC = () => {
  const { toast } = useToast();
  const [reports, setReports] = useState<Report[]>([]);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/reports');
      const data = await response.json();
      setReports(data.reports || []);
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  const updateReportStatus = async (reportId: number, status: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/reports/${reportId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Report status updated successfully!",
        });
        fetchReports();
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: "Please try again later.",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-destructive text-destructive-foreground';
      case 'investigating': return 'bg-warning text-warning-foreground';
      case 'resolved': return 'bg-success text-success-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      <Card className="card-base">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5" />
            <span>Worker Reports</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reports.length === 0 ? (
              <div className="text-center py-8">
                <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No reports submitted yet.</p>
              </div>
            ) : (
              reports.map((report) => (
                <Card key={report.id} className="border border-border">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <FileText className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">Report #{report.id}</span>
                          <Badge className={getStatusColor(report.status)}>
                            {report.status}
                          </Badge>
                        </div>
                        
                        <div className="space-y-2 text-sm text-muted-foreground">
                          <div className="flex items-center space-x-2">
                            <User className="w-4 h-4" />
                            <span>User ID: {report.userId}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <FileText className="w-4 h-4" />
                            <span>Complaint ID: {report.complaintId}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mb-4 p-3 bg-muted rounded-lg">
                      <p className="text-foreground">{report.description}</p>
                    </div>

                    <div className="flex space-x-2">
                      {report.status === 'open' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateReportStatus(report.id, 'investigating')}
                          >
                            Start Investigation
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateReportStatus(report.id, 'resolved')}
                          >
                            Mark Resolved
                          </Button>
                        </>
                      )}

                      {report.status === 'investigating' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateReportStatus(report.id, 'resolved')}
                        >
                          Mark Resolved
                        </Button>
                      )}

                      {report.status === 'resolved' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateReportStatus(report.id, 'open')}
                        >
                          Reopen
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReportManagement;