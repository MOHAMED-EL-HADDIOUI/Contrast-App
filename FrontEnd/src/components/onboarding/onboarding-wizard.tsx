'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/store/auth-store';
import { 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Sparkles,
  User,
  Heart,
  Shield,
  Globe
} from 'lucide-react';
import { OnboardingForm } from '@/types';
import { DemographicsStep } from './demographics-step';
import { InterestsStep } from './interests-step';
import { PreferencesStep } from './preferences-step';
import { PrivacyStep } from './privacy-step';
import { CompletionStep } from './completion-step';

const steps = [
  {
    id: 'demographics',
    title: 'Tell Us About Yourself',
    description: 'Help us understand your background and interests',
    icon: User,
    color: 'diversity',
  },
  {
    id: 'interests',
    title: 'What Do You Love?',
    description: 'Share your passions and activities',
    icon: Heart,
    color: 'harmony',
  },
  {
    id: 'preferences',
    title: 'Matching Preferences',
    description: 'Set your preferences for connections',
    icon: Sparkles,
    color: 'connection',
  },
  {
    id: 'privacy',
    title: 'Privacy Settings',
    description: 'Control what information you share',
    icon: Shield,
    color: 'default',
  },
  {
    id: 'completion',
    title: 'You\'re All Set!',
    description: 'Welcome to the community',
    icon: Globe,
    color: 'success',
  },
];

export function OnboardingWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Partial<OnboardingForm>>({});
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { updateUser } = useAuthStore();
  const router = useRouter();

  const progress = ((currentStep + 1) / steps.length) * 100;

  const handleNext = async (stepData: Record<string, unknown>) => {
    setFormData(prev => ({ ...prev, ...stepData }));
    
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      await handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);
    
    try {
      // Simulate API call to save onboarding data
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update user with onboarding data
      updateUser({
        // Update user profile with onboarding data
        interests: formData.interests || [],
        // Add other onboarding fields as needed
      });
      
      toast({
        title: 'Welcome to Inverse Social!',
        description: 'Your profile has been set up successfully.',
        variant: 'success',
      });

      router.push('/dashboard');
    } catch (error) {
      toast({
        title: 'Setup failed',
        description: 'Please try again or contact support.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const currentStepData = steps[currentStep];

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Progress Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-2xl font-bold text-gradient">Inverse Social</span>
            </div>
            <h1 className="text-3xl font-bold mb-2">{currentStepData.title}</h1>
            <p className="text-muted-foreground">{currentStepData.description}</p>
          </div>

          {/* Progress Bar */}
          <div className="space-y-4">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Step {currentStep + 1} of {steps.length}</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Step Indicators */}
          <div className="flex justify-center mt-6">
            <div className="flex items-center gap-2">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className={`
                    flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-colors
                    ${index <= currentStep 
                      ? 'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground' 
                      : 'bg-muted text-muted-foreground'
                    }
                  `}>
                    {index < currentStep ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      index + 1
                    )}
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`
                      w-8 h-0.5 mx-2 transition-colors
                      ${index < currentStep ? 'bg-primary' : 'bg-muted'}
                    `} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Step Content */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className={`
                  p-2 rounded-lg
                  ${currentStepData.color === 'diversity' && 'bg-gradient-to-r from-diversity-500 to-diversity-400'}
                  ${currentStepData.color === 'harmony' && 'bg-gradient-to-r from-harmony-500 to-harmony-400'}
                  ${currentStepData.color === 'connection' && 'bg-gradient-to-r from-connection-500 to-connection-400'}
                  ${currentStepData.color === 'default' && 'bg-gradient-to-r from-primary to-primary/80'}
                  ${currentStepData.color === 'success' && 'bg-gradient-to-r from-connection-500 to-connection-400'}
                `}>
                  <currentStepData.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl">{currentStepData.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">{currentStepData.description}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <AnimatePresence mode="wait">
                {currentStep === 0 && (
                  <DemographicsStep onNext={handleNext} initialData={formData} />
                )}
                {currentStep === 1 && (
                  <InterestsStep onNext={handleNext} initialData={formData} />
                )}
                {currentStep === 2 && (
                  <PreferencesStep onNext={handleNext} initialData={formData} />
                )}
                {currentStep === 3 && (
                  <PrivacyStep onNext={handleNext} initialData={formData} />
                )}
                {currentStep === 4 && (
                  <CompletionStep onComplete={handleComplete} isLoading={isLoading} />
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>

        {/* Navigation */}
        {currentStep < steps.length - 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex justify-between mt-8 max-w-2xl mx-auto"
          >
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Button>
            
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <span>Step {currentStep + 1} of {steps.length}</span>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
