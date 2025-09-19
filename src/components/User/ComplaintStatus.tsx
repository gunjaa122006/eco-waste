import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Clock, CheckCircle, AlertTriangle, Flag, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { mockApi, type Complaint } from '@/lib/mockApi';


const ComplaintStatus: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [reportText, setReportText] = useState('');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchComplaints();
  }, [user?.id]);

  const fetchComplaints = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const result = await mockApi.getComplaints(user.id);
      setComplaints(result.complaints || []);
    } catch (error) {
      console.error('Error fetching complaints:', error);
      toast({
        variant: "destructive",
        title: "Failed to load complaints",
        description: "Please refresh the page to try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'assigned': return <AlertTriangle className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-warning text-warning-foreground';
      case 'assigned': return 'bg-primary text-primary-foreground';
      case 'completed': return 'bg-success text-success-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const submitReport = async (complaintId: number) => {
    if (!user || !reportText.trim()) return;

    setIsSubmittingReport(true);

    try {
      const result = await mockApi.submitReport({
        complaintId,
        userId: user.id,
        description: reportText,
      });

      if (result.success) {
        toast({
          title: "Report submitted successfully!",
          description: "Your report has been sent to the admin team.",
        });
        setReportText('');
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to submit report",
        description: "Please try again later.",
      });
    } finally {
      setIsSubmittingReport(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        <span className="text-muted-foreground">Loading complaints...</span>
      </div>
    );
  }

  if (complaints.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No complaints submitted yet.</p>
        <p className="text-sm text-muted-foreground mt-2">
          Submit your first complaint using the form on the left.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {complaints.map((complaint) => (
        <Card key={complaint.id} className="border border-border">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <h3 className="font-medium text-foreground">{complaint.location}</h3>
                {complaint.coordinates && (
                  <p className="text-xs text-muted-foreground mt-1">
                    📍 GPS: {complaint.coordinates.latitude.toFixed(6)}, {complaint.coordinates.longitude.toFixed(6)}
                  </p>
                )}
                <p className="text-sm text-muted-foreground mt-1">
                  {complaint.description}
                </p>
              </div>
              <Badge className={`flex items-center space-x-1 ${getStatusColor(complaint.status)}`}>
                {getStatusIcon(complaint.status)}
                <span className="capitalize">{complaint.status}</span>
              </Badge>
            </div>

            {complaint.assignedWorker && (
              <div className="mb-3">
                <p className="text-sm text-muted-foreground">
                  Assigned to: <span className="font-medium">Worker {complaint.assignedWorker}</span>
                </p>
              </div>
            )}

            <div className="flex justify-between items-center">
              <p className="text-xs text-muted-foreground">
                Submitted: {new Date(complaint.createdAt).toLocaleDateString()}
              </p>
              
              {complaint.status === 'assigned' && (
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="flex items-center space-x-1">
                      <Flag className="w-3 h-3" />
                      <span>Report Issue</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Report Worker Issue</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        If the assigned worker didn't complete the task or there was an issue, please report it here.
                      </p>
                      <Textarea
                        placeholder="Describe the issue with the assigned worker..."
                        value={reportText}
                        onChange={(e) => setReportText(e.target.value)}
                        className="min-h-[100px]"
                      />
                      <Button
                        onClick={() => submitReport(complaint.id)}
                        disabled={isSubmittingReport || !reportText.trim()}
                        className="w-full"
                      >
                        {isSubmittingReport ? 'Submitting...' : 'Submit Report'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ComplaintStatus;