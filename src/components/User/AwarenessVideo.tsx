import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Play, SkipForward, CheckCircle } from 'lucide-react';

interface AwarenessVideoProps {
  onComplete: () => void;
  showSkip?: boolean;
}

const AwarenessVideo: React.FC<AwarenessVideoProps> = ({ onComplete, showSkip = true }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-accent/5 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        <Card className="card-base">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl mb-2">Environmental Awareness Training</CardTitle>
            <p className="text-muted-foreground">
              Learn about proper waste management and environmental protection
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Video Container */}
            <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
              <iframe
                className="w-full h-full"
                src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                title="Environmental Awareness Video"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            {/* Video Information */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="border border-border p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                    <Play className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium">Duration</h3>
                    <p className="text-sm text-muted-foreground">5 minutes</p>
                  </div>
                </div>
              </Card>

              <Card className="border border-border p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-accent-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium">Topics Covered</h3>
                    <p className="text-sm text-muted-foreground">Waste sorting, recycling</p>
                  </div>
                </div>
              </Card>

              <Card className="border border-border p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-success rounded-full flex items-center justify-center">
                    <SkipForward className="w-5 h-5 text-success-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium">Completion</h3>
                    <p className="text-sm text-muted-foreground">Required for access</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Key Learning Points */}
            <Card className="border border-border">
              <CardContent className="p-4">
                <h3 className="font-medium mb-3">Key Learning Points:</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span>Proper waste segregation techniques</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span>Environmental impact of waste management</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span>Community responsibility in sustainability</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span>How to use the waste management system effectively</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex space-x-4 justify-center">
              <Button
                onClick={onComplete}
                className="btn-primary flex items-center space-x-2"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Mark as Complete</span>
              </Button>
              
              {showSkip && (
                <Button
                  variant="outline"
                  onClick={onComplete}
                  className="flex items-center space-x-2"
                >
                  <SkipForward className="w-4 h-4" />
                  <span>Skip for Now</span>
                </Button>
              )}
            </div>

            <p className="text-center text-sm text-muted-foreground">
              This training video helps you understand proper waste management practices and how to effectively use our system.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AwarenessVideo;