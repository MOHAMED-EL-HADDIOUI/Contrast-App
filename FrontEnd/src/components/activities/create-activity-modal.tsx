'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { 
  X, 
  Calendar, 
  MapPin, 
  Users,
  Clock,
  Star,
  Plus,
  Zap
} from 'lucide-react';
import { Activity, ActivityType } from '@/types';

const createActivitySchema = z.object({
  name: z.string().min(3, 'Activity name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  type: z.nativeEnum(ActivityType),
  location: z.string().min(2, 'Please enter a location'),
  date: z.string().min(1, 'Please select a date'),
  time: z.string().min(1, 'Please select a time'),
  isPublic: z.boolean(),
  maxParticipants: z.number().min(1, 'Must allow at least 1 participant'),
});

type CreateActivityData = z.infer<typeof createActivitySchema>;

interface CreateActivityModalProps {
  onClose: () => void;
  onCreate: (activity: Partial<Activity>) => void;
}

const activityTypes = [
  { value: ActivityType.SPORTS, label: 'Sports', color: 'green' },
  { value: ActivityType.ARTS, label: 'Arts', color: 'purple' },
  { value: ActivityType.MUSIC, label: 'Music', color: 'pink' },
  { value: ActivityType.TRAVEL, label: 'Travel', color: 'blue' },
  { value: ActivityType.TECHNOLOGY, label: 'Technology', color: 'indigo' },
  { value: ActivityType.EDUCATION, label: 'Education', color: 'orange' },
  { value: ActivityType.VOLUNTEERING, label: 'Volunteering', color: 'red' },
  { value: ActivityType.BUSINESS, label: 'Business', color: 'gray' },
  { value: ActivityType.ENTERTAINMENT, label: 'Entertainment', color: 'yellow' },
  { value: ActivityType.LIFESTYLE, label: 'Lifestyle', color: 'teal' },
];

export function CreateActivityModal({ onClose, onCreate }: CreateActivityModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedType, setSelectedType] = useState<ActivityType | undefined>();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateActivityData>({
    resolver: zodResolver(createActivitySchema),
    defaultValues: {
      isPublic: true,
      maxParticipants: 20,
    },
  });

  const watchedValues = watch();

  const onSubmit = async (data: CreateActivityData) => {
    setIsLoading(true);
    
    try {
      // Combine date and time
      const dateTime = new Date(`${data.date}T${data.time}`);
      
      const activityData = {
        name: data.name,
        description: data.description,
        type: data.type,
        location: data.location,
        date: dateTime.toISOString(),
        isPublic: data.isPublic,
        maxParticipants: data.maxParticipants,
      };

      onCreate(activityData);
    } catch (error) {
      console.error('Error creating activity:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl"
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5 text-primary" />
                  Create New Activity
                </CardTitle>
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Activity Name */}
                <div className="space-y-2">
                  <label htmlFor="name" className="text-sm font-medium">
                    Activity Name *
                  </label>
                  <Input
                    id="name"
                    placeholder="e.g., Tech Meetup: AI & Machine Learning"
                    error={errors.name?.message}
                    {...register('name')}
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <label htmlFor="description" className="text-sm font-medium">
                    Description *
                  </label>
                  <Textarea
                    id="description"
                    placeholder="Describe your activity, what participants can expect, and any requirements..."
                    className="min-h-[100px]"
                    error={errors.description?.message}
                    {...register('description')}
                  />
                </div>

                {/* Activity Type */}
                <div className="space-y-4">
                  <label className="text-sm font-medium">Activity Type *</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {activityTypes.map((type) => (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => {
                          setSelectedType(type.value);
                          setValue('type', type.value);
                        }}
                        className={`p-3 rounded-lg border transition-all duration-200 ${
                          selectedType === type.value
                            ? 'ring-2 ring-primary bg-primary/5 border-primary'
                            : 'hover:bg-muted border-border'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full bg-${type.color}-500`} />
                          <span className="text-sm font-medium">{type.label}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                  {errors.type && (
                    <p className="text-sm text-destructive">{errors.type.message}</p>
                  )}
                </div>

                {/* Location and Date/Time */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="location" className="text-sm font-medium">
                      Location *
                    </label>
                    <Input
                      id="location"
                      placeholder="San Francisco, CA"
                      leftIcon={<MapPin className="h-4 w-4" />}
                      error={errors.location?.message}
                      {...register('location')}
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="maxParticipants" className="text-sm font-medium">
                      Max Participants
                    </label>
                    <Input
                      id="maxParticipants"
                      type="number"
                      placeholder="20"
                      leftIcon={<Users className="h-4 w-4" />}
                      error={errors.maxParticipants?.message}
                      {...register('maxParticipants', { valueAsNumber: true })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="date" className="text-sm font-medium">
                      Date *
                    </label>
                    <Input
                      id="date"
                      type="date"
                      leftIcon={<Calendar className="h-4 w-4" />}
                      error={errors.date?.message}
                      {...register('date')}
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="time" className="text-sm font-medium">
                      Time *
                    </label>
                    <Input
                      id="time"
                      type="time"
                      leftIcon={<Clock className="h-4 w-4" />}
                      error={errors.time?.message}
                      {...register('time')}
                    />
                  </div>
                </div>

                {/* Privacy Settings */}
                <div className="space-y-4">
                  <h3 className="font-semibold">Privacy Settings</h3>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-sm">Public Activity</h4>
                      <p className="text-xs text-muted-foreground">
                        Anyone can see and join this activity
                      </p>
                    </div>
                    <Switch
                      checked={watchedValues.isPublic}
                      onCheckedChange={(checked) => setValue('isPublic', checked)}
                    />
                  </div>
                </div>

                {/* Preview */}
                {watchedValues.name && watchedValues.description && (
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Preview</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-primary" />
                        <span className="font-medium">{watchedValues.name}</span>
                      </div>
                      <p className="text-muted-foreground">{watchedValues.description}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {watchedValues.location || 'Location'}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {watchedValues.maxParticipants} max
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    loading={isLoading}
                    className="flex-1"
                    variant="gradient"
                  >
                    {isLoading ? 'Creating...' : 'Create Activity'}
                    {!isLoading && <Zap className="ml-2 h-4 w-4" />}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
