'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  MapPin, 
  Calendar, 
  Users, 
  GraduationCap,
  Briefcase,
  Heart,
  Globe,
  Shield
} from 'lucide-react';
import { PoliticalView } from '@/types';

const demographicsSchema = z.object({
  age: z.number().min(18, 'You must be at least 18 years old').max(100, 'Please enter a valid age'),
  location: z.string().min(2, 'Please enter your location'),
  politicalView: z.nativeEnum(PoliticalView, {
    errorMap: () => ({ message: 'Please select your political view' }),
  }),
  background: z.string().min(10, 'Please tell us more about your background'),
  education: z.string().min(1, 'Please select your education level'),
  occupation: z.string().min(1, 'Please enter your occupation'),
});

type DemographicsData = z.infer<typeof demographicsSchema>;

interface DemographicsStepProps {
  onNext: (data: DemographicsData) => void;
  initialData?: Partial<DemographicsData>;
}

const educationLevels = [
  'High School',
  'Some College',
  'Associate Degree',
  'Bachelor\'s Degree',
  'Master\'s Degree',
  'Doctorate',
  'Professional Degree',
  'Other',
];

const politicalViews = [
  { value: PoliticalView.LIBERAL, label: 'Liberal', description: 'Progressive, open to change' },
  { value: PoliticalView.CONSERVATIVE, label: 'Conservative', description: 'Traditional values, stability' },
  { value: PoliticalView.MODERATE, label: 'Moderate', description: 'Balanced, pragmatic approach' },
  { value: PoliticalView.LIBERTARIAN, label: 'Libertarian', description: 'Individual freedom, limited government' },
  { value: PoliticalView.SOCIALIST, label: 'Socialist', description: 'Collective ownership, equality' },
  { value: PoliticalView.APOLITICAL, label: 'Apolitical', description: 'Not interested in politics' },
];

export function DemographicsStep({ onNext, initialData }: DemographicsStepProps) {
  const [selectedPoliticalView, setSelectedPoliticalView] = useState<PoliticalView | undefined>(
    initialData?.demographics?.politicalView
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<DemographicsData>({
    resolver: zodResolver(demographicsSchema),
    defaultValues: {
      age: initialData?.demographics?.age || 25,
      location: initialData?.demographics?.location || '',
      politicalView: initialData?.demographics?.politicalView,
      background: initialData?.demographics?.background || '',
      education: initialData?.demographics?.education || '',
      occupation: initialData?.demographics?.occupation || '',
    },
  });

  const onSubmit = (data: DemographicsData) => {
    onNext(data);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-2">Tell Us About Yourself</h2>
        <p className="text-muted-foreground">
          This information helps us create better matches while respecting your privacy
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Age and Location */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="age" className="text-sm font-medium">
              Age
            </label>
            <Input
              id="age"
              type="number"
              placeholder="25"
              leftIcon={<Calendar className="h-4 w-4" />}
              error={errors.age?.message}
              {...register('age', { valueAsNumber: true })}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="location" className="text-sm font-medium">
              Location
            </label>
            <Input
              id="location"
              placeholder="San Francisco, CA"
              leftIcon={<MapPin className="h-4 w-4" />}
              error={errors.location?.message}
              {...register('location')}
            />
          </div>
        </div>

        {/* Education and Occupation */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="education" className="text-sm font-medium">
              Education Level
            </label>
            <Select onValueChange={(value) => setValue('education', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select education level" />
              </SelectTrigger>
              <SelectContent>
                {educationLevels.map((level) => (
                  <SelectItem key={level} value={level}>
                    {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.education && (
              <p className="text-sm text-destructive">{errors.education.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <label htmlFor="occupation" className="text-sm font-medium">
              Occupation
            </label>
            <Input
              id="occupation"
              placeholder="Software Engineer"
              leftIcon={<Briefcase className="h-4 w-4" />}
              error={errors.occupation?.message}
              {...register('occupation')}
            />
          </div>
        </div>

        {/* Political View */}
        <div className="space-y-4">
          <label className="text-sm font-medium">Political View</label>
          <div className="grid grid-cols-2 gap-3">
            {politicalViews.map((view) => (
              <motion.div
                key={view.value}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card
                  className={`cursor-pointer transition-all duration-200 ${
                    selectedPoliticalView === view.value
                      ? 'ring-2 ring-primary bg-primary/5'
                      : 'hover:bg-muted/50'
                  }`}
                  onClick={() => {
                    setSelectedPoliticalView(view.value);
                    setValue('politicalView', view.value);
                  }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`
                        p-2 rounded-lg
                        ${selectedPoliticalView === view.value 
                          ? 'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground' 
                          : 'bg-muted text-muted-foreground'
                        }
                      `}>
                        <Users className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="font-medium">{view.label}</h4>
                        <p className="text-sm text-muted-foreground">{view.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          {errors.politicalView && (
            <p className="text-sm text-destructive">{errors.politicalView.message}</p>
          )}
        </div>

        {/* Background Story */}
        <div className="space-y-2">
          <label htmlFor="background" className="text-sm font-medium">
            Tell us about your background
          </label>
          <Textarea
            id="background"
            placeholder="Share your story, experiences, and what makes you unique..."
            className="min-h-[100px]"
            error={errors.background?.message}
            {...register('background')}
          />
          <p className="text-xs text-muted-foreground">
            This helps us understand your perspective and create better matches
          </p>
        </div>

        {/* Privacy Note */}
        <div className="bg-muted/50 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h4 className="font-medium mb-1">Your Privacy Matters</h4>
              <p className="text-sm text-muted-foreground">
                This information is used to create better matches. You can control what&apos;s visible 
                to others in your privacy settings.
              </p>
            </div>
          </div>
        </div>

        <Button type="submit" className="w-full" variant="gradient">
          Continue to Interests
        </Button>
      </form>
    </motion.div>
  );
}
