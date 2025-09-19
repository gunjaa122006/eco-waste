import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Phone, DollarSign, Recycle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { mockApi, type Worker } from '@/lib/mockApi';


const WorkerDirectory: React.FC = () => {
  const { toast } = useToast();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchWorkers();
  }, []);

  const fetchWorkers = async () => {
    setIsLoading(true);
    try {
      const result = await mockApi.getWorkers();
      setWorkers(result.workers || []);
    } catch (error) {
      console.error('Error fetching workers:', error);
      toast({
        variant: "destructive",
        title: "Failed to load workers",
        description: "Please refresh the page to try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const contactWorker = (worker: Worker) => {
    toast({
      title: `Contacting ${worker.name}`,
      description: `Phone: ${worker.phone}`,
    });
  };

  const MaterialPrice: React.FC<{ material: string; price: number; icon?: React.ReactNode }> = ({ 
    material, 
    price, 
    icon 
  }) => (
    <div className="flex items-center justify-between p-2 bg-muted rounded">
      <div className="flex items-center space-x-2">
        {icon}
        <span className="text-sm font-medium">{material}</span>
      </div>
      <div className="flex items-center space-x-1">
        <DollarSign className="w-3 h-3 text-primary" />
        <span className="font-bold text-primary">{price}</span>
        <span className="text-xs text-muted-foreground">/kg</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Card className="card-base">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Recycle className="w-5 h-5" />
            <span>Waste Collection Workers</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-6">
            Connect directly with waste collection workers in your area. Compare prices and choose the best service for your needs.
          </p>
          
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              <span className="text-muted-foreground">Loading workers...</span>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {workers.map((worker) => (
              <Card key={worker.id} className="border border-border hover-lift">
                <CardContent className="p-6">
                  <div className="text-center mb-4">
                    <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-3">
                      <Recycle className="w-8 h-8 text-primary-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">{worker.name}</h3>
                    <div className="flex items-center justify-center space-x-2 text-muted-foreground mt-2">
                      <Phone className="w-4 h-4" />
                      <span className="text-sm">{worker.phone}</span>
                    </div>
                  </div>

                  <div className="space-y-3 mb-6">
                    <h4 className="text-sm font-medium text-foreground">Material Prices:</h4>
                    
                    <MaterialPrice
                      material="Steel"
                      price={worker.priceSteel}
                      icon={<div className="w-3 h-3 bg-gray-600 rounded-full" />}
                    />
                    
                    <MaterialPrice
                      material="Plastic"
                      price={worker.pricePlastic}
                      icon={<div className="w-3 h-3 bg-blue-500 rounded-full" />}
                    />
                    
                    <MaterialPrice
                      material="Paper"
                      price={worker.pricePaper}
                      icon={<div className="w-3 h-3 bg-amber-600 rounded-full" />}
                    />
                  </div>

                  <Button
                    onClick={() => contactWorker(worker)}
                    className="w-full btn-primary"
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    Contact Worker
                  </Button>
                </CardContent>
              </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default WorkerDirectory;