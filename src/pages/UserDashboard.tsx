import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Layout/Header';
import ComplaintForm from '@/components/User/ComplaintForm';
import ComplaintStatus from '@/components/User/ComplaintStatus';
import WorkerDirectory from '@/components/User/WorkerDirectory';
import CreditsSection from '@/components/User/CreditsSection';
import AwarenessVideo from '@/components/User/AwarenessVideo';
import UserProfileManagement from '@/components/User/UserProfileManagement';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, Users, Award, Video, User } from 'lucide-react';

const UserDashboard: React.FC = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [showVideo, setShowVideo] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    // Check if user has seen the awareness video
    const hasSeenVideo = localStorage.getItem(`video_seen_${user?.id}`);
    if (!hasSeenVideo) {
      setShowVideo(true);
    }
  }, [user?.id]);

  const handleVideoComplete = () => {
    localStorage.setItem(`video_seen_${user?.id}`, 'true');
    setShowVideo(false);
  };

  const fetchComplaints = () => {
    // Trigger refresh of complaint status
    setRefreshKey(prev => prev + 1);
  };

  if (showVideo) {
    return <AwarenessVideo onComplete={handleVideoComplete} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-accent/5">
      <Header />
      
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {t('user.welcomeMessage')}, {user?.name}!
          </h1>
          <p className="text-muted-foreground">
            Manage your waste complaints and track your environmental impact.
          </p>
        </div>

        <Tabs defaultValue="complaints" className="space-y-6">
          <TabsList className="grid grid-cols-5 w-full max-w-3xl">
            <TabsTrigger value="complaints" className="flex items-center space-x-2">
              <FileText className="w-4 h-4" />
              <span>{t('header.complaints')}</span>
            </TabsTrigger>
            <TabsTrigger value="workers" className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>{t('header.workers')}</span>
            </TabsTrigger>
            <TabsTrigger value="credits" className="flex items-center space-x-2">
              <Award className="w-4 h-4" />
              <span>{t('header.credits')}</span>
            </TabsTrigger>
            <TabsTrigger value="video" className="flex items-center space-x-2">
              <Video className="w-4 h-4" />
              <span>{t('awarenessVideo.title')}</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center space-x-2">
              <User className="w-4 h-4" />
              <span>{t('header.profile')}</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="complaints" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="card-base">
                <CardHeader>
                  <CardTitle>{t('complaints.newComplaint')}</CardTitle>
                </CardHeader>
        <CardContent>
          <ComplaintForm onSubmitSuccess={fetchComplaints} />
        </CardContent>
              </Card>
              
              <Card className="card-base">
                <CardHeader>
                  <CardTitle>{t('user.myComplaints')}</CardTitle>
                </CardHeader>
        <CardContent>
          <ComplaintStatus key={refreshKey} />
        </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="workers">
            <WorkerDirectory />
          </TabsContent>

          <TabsContent value="credits">
            <CreditsSection />
          </TabsContent>

          <TabsContent value="video">
            <Card className="card-base">
              <CardHeader>
                <CardTitle>{t('awarenessVideo.title')}</CardTitle>
              </CardHeader>
              <CardContent>
                <AwarenessVideo onComplete={() => {}} showSkip={false} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile">
            <UserProfileManagement />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default UserDashboard;