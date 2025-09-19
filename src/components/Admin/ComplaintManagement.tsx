import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { MapPin, Calendar, User, Image } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import ExportButton from '../Export/ExportButton';
import type { Complaint } from '@/lib/mockApi';

interface Worker {
  id: number;
  name: string;
  phone: string;
}

const ComplaintManagement: React.FC = () => {
  const { toast } = useToast();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [selectedWorker, setSelectedWorker] = useState<string>('');
  const [assigningComplaint, setAssigningComplaint] = useState<number | null>(null);

  useEffect(() => {
    fetchComplaints();
    fetchWorkers();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/complaints');
      const data = await response.json();
      setComplaints(data.complaints || []);
    } catch (error) {
      console.error('Error fetching complaints:', error);
    }
  };

  const fetchWorkers = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/workers');
      const data = await response.json();
      setWorkers(data.workers || []);
    } catch (error) {
      console.error('Error fetching workers:', error);
    }
  };

  const assignWorker = async (complaintId: number) => {
    if (!selectedWorker) return;

    try {
      const response = await fetch(`http://localhost:3001/api/complaints/${complaintId}/assign`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          workerId: parseInt(selectedWorker),
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Worker assigned successfully!",
          description: `Complaint has been assigned to ${workers.find(w => w.id === parseInt(selectedWorker))?.name}`,
        });
        fetchComplaints();
        setAssigningComplaint(null);
        setSelectedWorker('');
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Assignment failed",
        description: "Please try again later.",
      });
    }
  };

  const updateStatus = async (complaintId: number, status: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/complaints/${complaintId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Status updated successfully!",
        });
        fetchComplaints();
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
      case 'pending': return 'bg-warning text-warning-foreground';
      case 'assigned': return 'bg-primary text-primary-foreground';
      case 'completed': return 'bg-success text-success-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      <Card className="card-base">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>All Complaints</CardTitle>
            <ExportButton complaints={complaints} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {complaints.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No complaints found.</p>
            ) : (
              complaints.map((complaint) => (
                <Card key={complaint.id} className="border border-border">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{complaint.name}</span>
                          <Badge className={getStatusColor(complaint.status)}>
                            {complaint.status}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center space-x-2 mb-2 text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          <div>
                            <span>{complaint.location}</span>
                            {complaint.coordinates && (
                              <div className="text-xs text-green-600">
                                📍 GPS: {complaint.coordinates.latitude.toFixed(6)}, {complaint.coordinates.longitude.toFixed(6)}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <p className="text-foreground mb-2">{complaint.description}</p>
                        
                        <div className="flex items-center space-x-2 text-muted-foreground text-sm">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(complaint.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {complaint.photo && (
                        <div className="ml-4">
                          <img
                            src={`http://localhost:3001${complaint.photo}`}
                            alt="Complaint"
                            className="w-24 h-24 object-cover rounded-lg border"
                          />
                        </div>
                      )}
                    </div>

                    {complaint.assignedWorker && (
                      <div className="mb-4 p-3 bg-secondary rounded-lg">
                        <p className="text-sm">
                          <strong>Assigned to:</strong> {workers.find(w => w.id === complaint.assignedWorker)?.name}
                        </p>
                      </div>
                    )}

                    <div className="flex space-x-2">
                      {complaint.status === 'pending' && (
                        <Dialog open={assigningComplaint === complaint.id} onOpenChange={(open) => {
                          if (!open) {
                            setAssigningComplaint(null);
                            setSelectedWorker('');
                          }
                        }}>
                          <DialogTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setAssigningComplaint(complaint.id)}
                            >
                              Assign Worker
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Assign Worker</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <RadioGroup value={selectedWorker} onValueChange={setSelectedWorker}>
                                {workers.map((worker) => (
                                  <div key={worker.id} className="flex items-center space-x-2">
                                    <RadioGroupItem value={worker.id.toString()} id={worker.id.toString()} />
                                    <Label htmlFor={worker.id.toString()} className="flex-1">
                                      {worker.name} - {worker.phone}
                                    </Label>
                                  </div>
                                ))}
                              </RadioGroup>
                              <Button
                                onClick={() => assignWorker(complaint.id)}
                                disabled={!selectedWorker}
                                className="w-full"
                              >
                                Assign Worker
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}

                      {complaint.status === 'assigned' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateStatus(complaint.id, 'completed')}
                        >
                          Mark Completed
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

export default ComplaintManagement;