import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Award, Star, Crown } from 'lucide-react';

interface Champion {
  id: number;
  name: string;
  email: string;
  credits: number;
}

const GreenChampion: React.FC = () => {
  const [champion, setChampion] = useState<Champion | null>(null);

  useEffect(() => {
    fetchGreenChampion();
  }, []);

  const fetchGreenChampion = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/green-champion');
      const data = await response.json();
      setChampion(data.champion);
    } catch (error) {
      console.error('Error fetching green champion:', error);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="card-base">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Trophy className="w-5 h-5 text-accent" />
            <span>Green Champion</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {champion ? (
            <div className="text-center space-y-6">
              <div className="relative">
                <div className="w-24 h-24 mx-auto gradient-secondary rounded-full flex items-center justify-center shadow-strong">
                  <Crown className="w-12 h-12 text-accent-foreground" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                  <Star className="w-4 h-4 text-accent-foreground" />
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  {champion.name}
                </h3>
                <p className="text-muted-foreground mb-4">{champion.email}</p>
                
                <div className="flex justify-center items-center space-x-2">
                  <Award className="w-6 h-6 text-primary" />
                  <span className="text-3xl font-bold text-primary">{champion.credits}</span>
                  <span className="text-muted-foreground">Credits</span>
                </div>
              </div>

              <div className="bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 p-6 rounded-lg">
                <p className="text-lg font-medium text-foreground mb-2">
                  🌱 Environmental Champion
                </p>
                <p className="text-muted-foreground">
                  Leading the community in sustainable waste management practices
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No users with credits found.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="card-base">
        <CardHeader>
          <CardTitle>Champion Benefits</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center mt-1">
                <Star className="w-3 h-3 text-primary-foreground" />
              </div>
              <div>
                <h4 className="font-medium">Recognition Badge</h4>
                <p className="text-sm text-muted-foreground">
                  Display of achievement across the platform
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center mt-1">
                <Award className="w-3 h-3 text-accent-foreground" />
              </div>
              <div>
                <h4 className="font-medium">Priority Support</h4>
                <p className="text-sm text-muted-foreground">
                  Faster response times for complaints and requests
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-success rounded-full flex items-center justify-center mt-1">
                <Trophy className="w-3 h-3 text-success-foreground" />
              </div>
              <div>
                <h4 className="font-medium">Community Impact</h4>
                <p className="text-sm text-muted-foreground">
                  Inspiring others to participate in sustainable practices
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GreenChampion;