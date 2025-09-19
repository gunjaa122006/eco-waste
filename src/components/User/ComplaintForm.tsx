import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { useGeolocation } from '@/hooks/useGeolocation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, Camera, CheckCircle, MapPin, Loader2, AlertTriangle, Clock, Minus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { mockApi } from '@/lib/mockApi';

const ComplaintForm: React.FC<{ onSubmitSuccess?: () => void }> = ({ onSubmitSuccess }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { getCurrentPosition, loading: locationLoading } = useGeolocation();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    location: '',
    coordinates: null as { latitude: number; longitude: number } | null,
    description: '',
    priority: 'medium' as 'high' | 'medium' | 'low',
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPhoto(e.target.files[0]);
    }
  };

  const handleGetCurrentLocation = async () => {
    const position = await getCurrentPosition();
    if (position) {
      setFormData(prev => ({
        ...prev,
        location: position.address || `${position.latitude.toFixed(6)}, ${position.longitude.toFixed(6)}`,
        coordinates: {
          latitude: position.latitude,
          longitude: position.longitude
        }
      }));
      toast({
        title: "Location detected",
        description: `Exact coordinates captured: ${position.latitude.toFixed(6)}, ${position.longitude.toFixed(6)}`,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);

    try {
      const result = await mockApi.submitComplaint({
        userId: user.id,
        name: formData.name,
        location: formData.location,
        coordinates: formData.coordinates,
        description: formData.description,
        priority: formData.priority,
        photo: photo || undefined,
      });

      if (result.success) {
        toast({
          title: t('complaints.complaintSubmitted'),
          description: "Your complaint has been logged and will be reviewed by our team.",
          action: (
            <div className="flex items-center space-x-2 text-primary">
              <CheckCircle className="w-4 h-4" />
              <span>{t('common.submit')}</span>
            </div>
          ),
        });
        
        // Reset form
        setFormData({ 
          name: user?.name || '', 
          location: '', 
          coordinates: null,
          description: '', 
          priority: 'medium' 
        });
        setPhoto(null);
        
        // Reset file input
        const fileInput = document.getElementById('photo') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        
        // Notify parent component to refresh complaints
        if (onSubmitSuccess) onSubmitSuccess();
      } else {
        throw new Error('Submission failed');
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: t('messages.error'),
        description: t('messages.serverError'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium">{t('complaints.name')}</label>
        <Input
          name="name"
          value={formData.name}
          onChange={handleInputChange}
          required
          className="w-full"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">{t('complaints.location')}</label>
        <div className="flex gap-2">
          <Input
            name="location"
            value={formData.location}
            onChange={handleInputChange}
            placeholder="e.g., 123 Main Street, Downtown"
            required
            className="flex-1"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleGetCurrentLocation}
            disabled={locationLoading}
            className="flex items-center gap-2"
          >
            {locationLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <MapPin className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {locationLoading ? 'Locating...' : 'Get GPS'}
            </span>
          </Button>
        </div>
        {formData.coordinates && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-green-50 p-2 rounded">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span>
              GPS Coordinates: {formData.coordinates.latitude.toFixed(6)}, {formData.coordinates.longitude.toFixed(6)}
            </span>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">{t('complaints.description')}</label>
        <Textarea
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          placeholder={t('complaints.description')}
          required
          className="w-full min-h-[100px]"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">{t('complaints.priority')}</label>
        <Select 
          value={formData.priority} 
          onValueChange={(value: 'high' | 'medium' | 'low') => 
            setFormData(prev => ({ ...prev, priority: value }))
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="high" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <span className="text-red-600 font-medium">{t('complaints.high')}</span>
            </SelectItem>
            <SelectItem value="medium" className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-yellow-500" />
              <span className="text-yellow-600">{t('complaints.medium')}</span>
            </SelectItem>
            <SelectItem value="low" className="flex items-center gap-2">
              <Minus className="h-4 w-4 text-green-500" />
              <span className="text-green-600">{t('complaints.low')}</span>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">{t('complaints.photo')} ({t('common.optional')})</label>
        <div className="flex items-center space-x-3">
          <Input
            id="photo"
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="flex-1"
          />
          <div className="flex items-center space-x-1 text-muted-foreground">
            <Camera className="w-4 h-4" />
            <Upload className="w-4 h-4" />
          </div>
        </div>
        {photo && (
          <p className="text-sm text-muted-foreground">
            Selected: {photo.name}
          </p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full btn-primary"
        disabled={isSubmitting}
      >
        {isSubmitting ? t('common.loading') : t('common.submit') + ' ' + t('complaints.title')}
      </Button>
    </form>
  );
};

export default ComplaintForm;