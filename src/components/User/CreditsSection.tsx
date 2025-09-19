import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Award, Gift, Star, Target, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { mockApi } from '@/lib/mockApi';

const CreditsSection: React.FC = () => {
  const { user, updateCredits } = useAuth();
  const { toast } = useToast();
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [redeemCode, setRedeemCode] = useState<string>('');

  const progressPercentage = user ? (user.credits / 100) * 100 : 0;
  const canRedeem = user && user.credits >= 100;

  const handleRedeem = async () => {
    if (!user || !canRedeem) return;

    setIsRedeeming(true);

    try {
      const result = await mockApi.redeemCredits(user.id);

      if (result.success && result.redeemCode) {
        setRedeemCode(result.redeemCode);
        updateCredits(result.remainingCredits || 20); // Mock remaining credits
        
        toast({
          title: "Credits redeemed successfully!",
          description: `Your redeem code: ${result.redeemCode}`,
          action: (
            <div className="flex items-center space-x-2 text-primary">
              <CheckCircle className="w-4 h-4" />
              <span>Redeemed</span>
            </div>
          ),
        });
      } else {
        throw new Error(result.message || 'Redemption failed');
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Redemption failed",
        description: "Please try again later.",
      });
    } finally {
      setIsRedeeming(false);
    }
  };

  const creditsMilestones = [
    { credits: 25, reward: 'Bronze Badge', icon: <Award className="w-4 h-4" /> },
    { credits: 50, reward: 'Silver Badge', icon: <Star className="w-4 h-4" /> },
    { credits: 100, reward: 'Redeem Reward', icon: <Gift className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6">
      <Card className="card-base">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-primary" />
            <span>My Credits</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-6">
            <div>
              <div className="text-6xl font-bold text-primary mb-2">
                {user?.credits || 0}
              </div>
              <p className="text-muted-foreground">Total Credits Earned</p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Progress to Redemption</span>
                <span className="text-sm text-muted-foreground">
                  {user?.credits || 0}/100 Credits
                </span>
              </div>
              <Progress value={Math.min(progressPercentage, 100)} className="h-3" />
            </div>

            {canRedeem && (
              <div className="p-4 bg-primary/10 rounded-lg space-y-3">
                <div className="flex items-center justify-center space-x-2 text-primary">
                  <Gift className="w-5 h-5" />
                  <span className="font-semibold">Ready to Redeem!</span>
                </div>
                <Button
                  onClick={handleRedeem}
                  disabled={isRedeeming}
                  className="btn-primary"
                >
                  {isRedeeming ? 'Redeeming...' : 'Redeem 100 Credits'}
                </Button>
              </div>
            )}

            {redeemCode && (
              <Card className="border-primary bg-primary/5">
                <CardContent className="p-4 text-center">
                  <h3 className="font-semibold mb-2">Your Redeem Code</h3>
                  <div className="text-2xl font-mono bg-primary text-primary-foreground px-4 py-2 rounded">
                    {redeemCode}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    Save this code for your reward redemption
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="card-base">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="w-5 h-5" />
            <span>Credit Milestones</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {creditsMilestones.map((milestone) => {
              const isAchieved = (user?.credits || 0) >= milestone.credits;
              return (
                <div
                  key={milestone.credits}
                  className={`flex items-center space-x-3 p-3 rounded-lg border ${
                    isAchieved 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    isAchieved 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {milestone.icon}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{milestone.reward}</p>
                    <p className="text-sm text-muted-foreground">
                      {milestone.credits} Credits
                    </p>
                  </div>
                  {isAchieved && (
                    <div className="text-primary font-semibold">
                      ✓ Achieved
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card className="card-base">
        <CardHeader>
          <CardTitle>How to Earn Credits</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
              <div>
                <strong>Submit Complaints:</strong> Report waste issues in your area
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
              <div>
                <strong>Community Engagement:</strong> Participate in environmental activities
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
              <div>
                <strong>Proper Waste Sorting:</strong> Follow recycling guidelines
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
              <div>
                <strong>Admin Recognition:</strong> Credits awarded for good practices
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreditsSection;