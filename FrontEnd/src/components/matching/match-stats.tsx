'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Heart, 
  X, 
  Users, 
  TrendingUp,
  Sparkles
} from 'lucide-react';

interface MatchStatsProps {
  totalMatches: number;
  likedCount: number;
  passedCount: number;
}

export function MatchStats({ totalMatches, likedCount, passedCount }: MatchStatsProps) {
  const matchRate = totalMatches > 0 ? Math.round((likedCount / totalMatches) * 100) : 0;

  return (
    <Card className="w-64">
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="font-semibold text-sm">Match Stats</span>
          </div>
          
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-lg font-bold text-connection-500">{likedCount}</div>
              <div className="text-xs text-muted-foreground">Liked</div>
            </div>
            <div>
              <div className="text-lg font-bold text-muted-foreground">{passedCount}</div>
              <div className="text-xs text-muted-foreground">Passed</div>
            </div>
            <div>
              <div className="text-lg font-bold text-diversity-500">{totalMatches}</div>
              <div className="text-xs text-muted-foreground">Total</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span>Match Rate</span>
              <span className="font-medium">{matchRate}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="h-2 rounded-full bg-gradient-to-r from-connection-500 to-connection-400 transition-all duration-500"
                style={{ width: `${matchRate}%` }}
              />
            </div>
          </div>

          {matchRate > 50 && (
            <Badge variant="success" className="w-full justify-center">
              <TrendingUp className="h-3 w-3 mr-1" />
              Great match rate!
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
