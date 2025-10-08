'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Music, 
  Camera, 
  Gamepad2, 
  Dumbbell, 
  BookOpen, 
  Utensils,
  Plane,
  Palette,
  Code,
  Heart,
  Globe,
  Zap
} from 'lucide-react';

interface InterestsStepProps {
  onNext: (data: { interests: string[] }) => void;
  initialData?: { interests?: string[] };
}

const interestCategories = [
  {
    id: 'technology',
    name: 'Technology',
    icon: Code,
    color: 'from-blue-500 to-blue-400',
    interests: [
      'Programming', 'AI & Machine Learning', 'Web Development', 'Mobile Apps',
      'Cybersecurity', 'Data Science', 'Blockchain', 'IoT'
    ]
  },
  {
    id: 'arts',
    name: 'Arts & Culture',
    icon: Palette,
    color: 'from-purple-500 to-purple-400',
    interests: [
      'Painting', 'Photography', 'Music', 'Theater', 'Dance', 'Literature',
      'Film', 'Sculpture', 'Digital Art', 'Poetry'
    ]
  },
  {
    id: 'sports',
    name: 'Sports & Fitness',
    icon: Dumbbell,
    color: 'from-green-500 to-green-400',
    interests: [
      'Running', 'Weightlifting', 'Yoga', 'Swimming', 'Basketball', 'Soccer',
      'Tennis', 'Hiking', 'Cycling', 'Martial Arts'
    ]
  },
  {
    id: 'lifestyle',
    name: 'Lifestyle',
    icon: Heart,
    color: 'from-pink-500 to-pink-400',
    interests: [
      'Cooking', 'Travel', 'Fashion', 'Interior Design', 'Gardening',
      'Meditation', 'Wellness', 'Fashion', 'Beauty'
    ]
  },
  {
    id: 'entertainment',
    name: 'Entertainment',
    icon: Gamepad2,
    color: 'from-orange-500 to-orange-400',
    interests: [
      'Gaming', 'Movies', 'TV Shows', 'Podcasts', 'Comedy', 'Gaming',
      'Streaming', 'Board Games', 'Video Games', 'Anime'
    ]
  },
  {
    id: 'learning',
    name: 'Learning',
    icon: BookOpen,
    color: 'from-indigo-500 to-indigo-400',
    interests: [
      'Reading', 'Languages', 'History', 'Philosophy', 'Science',
      'Psychology', 'Economics', 'Politics', 'Education'
    ]
  }
];

export function InterestsStep({ onNext, initialData }: InterestsStepProps) {
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    initialData?.interests || []
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const handleInterestToggle = (interest: string) => {
    setSelectedInterests(prev => 
      prev.includes(interest) 
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handleCategoryToggle = (categoryId: string) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(c => c !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleNext = () => {
    onNext({ interests: selectedInterests });
  };

  const isComplete = selectedInterests.length >= 3;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-2">What Do You Love?</h2>
        <p className="text-muted-foreground">
          Select your interests to help us find people with similar passions
        </p>
        <div className="mt-4">
          <Badge variant="secondary" className="text-sm">
            {selectedInterests.length} interests selected
          </Badge>
        </div>
      </div>

      {/* Category Selection */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Browse Categories</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {interestCategories.map((category) => (
            <motion.div
              key={category.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card
                className={`cursor-pointer transition-all duration-200 ${
                  selectedCategories.includes(category.id)
                    ? 'ring-2 ring-primary bg-primary/5'
                    : 'hover:bg-muted/50'
                }`}
                onClick={() => handleCategoryToggle(category.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`
                      p-2 rounded-lg bg-gradient-to-r ${category.color} text-white
                    `}>
                      <category.icon className="h-4 w-4" />
                    </div>
                    <span className="font-medium">{category.name}</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Interest Selection */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Select Your Interests</h3>
        <div className="space-y-6">
          {interestCategories.map((category) => (
            <div key={category.id} className="space-y-3">
              <div className="flex items-center gap-2">
                <div className={`p-1 rounded bg-gradient-to-r ${category.color}`}>
                  <category.icon className="h-4 w-4 text-white" />
                </div>
                <h4 className="font-medium">{category.name}</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {category.interests.map((interest) => (
                  <motion.button
                    key={interest}
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleInterestToggle(interest)}
                    className={`
                      px-3 py-2 text-sm rounded-full border transition-all duration-200
                      ${selectedInterests.includes(interest)
                        ? 'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-primary'
                        : 'bg-background hover:bg-muted border-border'
                      }
                    `}
                  >
                    {interest}
                  </motion.button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Interests Summary */}
      {selectedInterests.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-muted/50 rounded-lg p-4"
        >
          <h4 className="font-medium mb-3">Your Selected Interests</h4>
          <div className="flex flex-wrap gap-2">
            {selectedInterests.map((interest) => (
              <Badge
                key={interest}
                variant="secondary"
                className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground"
                onClick={() => handleInterestToggle(interest)}
              >
                {interest} ×
              </Badge>
            ))}
          </div>
        </motion.div>
      )}

      {/* Progress Indicator */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>Minimum 3 interests required</span>
          <span className={isComplete ? 'text-connection-600' : 'text-muted-foreground'}>
            {selectedInterests.length}/3
          </span>
        </div>
        <div className="w-full bg-muted rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              isComplete ? 'bg-gradient-to-r from-connection-500 to-connection-400' : 'bg-muted'
            }`}
            style={{ width: `${Math.min((selectedInterests.length / 3) * 100, 100)}%` }}
          />
        </div>
      </div>

      <Button 
        onClick={handleNext} 
        className="w-full" 
        variant="gradient"
        disabled={!isComplete}
      >
        Continue to Preferences
        {isComplete && <Zap className="ml-2 h-4 w-4" />}
      </Button>
    </motion.div>
  );
}
