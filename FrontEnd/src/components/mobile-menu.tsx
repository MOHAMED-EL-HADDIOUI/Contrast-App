'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  X, 
  User, 
  Settings, 
  LogOut, 
  Heart, 
  MessageCircle,
  Activity,
  Bell,
  Menu
} from 'lucide-react';
import { User as UserType } from '@/types';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  isAuthenticated: boolean;
  user: UserType | null;
}

export function MobileMenu({ isOpen, onClose, isAuthenticated, user }: MobileMenuProps) {
  const handleLogout = () => {
    // Handle logout logic here
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Menu */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-80 bg-background border-l z-50"
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="text-lg font-semibold">Menu</h2>
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                {isAuthenticated && user ? (
                  <div className="p-6 space-y-6">
                    {/* User Info */}
                    <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={user.profileImage} alt={user.username} />
                        <AvatarFallback className="bg-gradient-to-r from-diversity-500 to-diversity-400 text-white">
                          {user.firstName[0]}{user.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold">{user.firstName} {user.lastName}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                    </div>

                    {/* Navigation */}
                    <nav className="space-y-2">
                      <Link href="/dashboard" onClick={onClose}>
                        <Button variant="ghost" className="w-full justify-start">
                          <User className="mr-3 h-4 w-4" />
                          Dashboard
                        </Button>
                      </Link>
                      <Link href="/matches" onClick={onClose}>
                        <Button variant="ghost" className="w-full justify-start">
                          <Heart className="mr-3 h-4 w-4" />
                          Matches
                        </Button>
                      </Link>
                      <Link href="/messages" onClick={onClose}>
                        <Button variant="ghost" className="w-full justify-start">
                          <MessageCircle className="mr-3 h-4 w-4" />
                          Messages
                        </Button>
                      </Link>
                      <Link href="/activities" onClick={onClose}>
                        <Button variant="ghost" className="w-full justify-start">
                          <Activity className="mr-3 h-4 w-4" />
                          Activities
                        </Button>
                      </Link>
                      <Link href="/notifications" onClick={onClose}>
                        <Button variant="ghost" className="w-full justify-start">
                          <Bell className="mr-3 h-4 w-4" />
                          Notifications
                        </Button>
                      </Link>
                      <Link href="/settings" onClick={onClose}>
                        <Button variant="ghost" className="w-full justify-start">
                          <Settings className="mr-3 h-4 w-4" />
                          Settings
                        </Button>
                      </Link>
                    </nav>

                    {/* Logout */}
                    <div className="pt-4 border-t">
                      <Button 
                        variant="ghost" 
                        className="w-full justify-start text-destructive hover:text-destructive"
                        onClick={handleLogout}
                      >
                        <LogOut className="mr-3 h-4 w-4" />
                        Log out
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 space-y-4">
                    <Link href="/auth/login" onClick={onClose}>
                      <Button variant="outline" className="w-full">
                        Sign In
                      </Button>
                    </Link>
                    <Link href="/auth/register" onClick={onClose}>
                      <Button variant="gradient" className="w-full">
                        Get Started
                      </Button>
                    </Link>
                  </div>
                )}

                {/* Footer Links */}
                <div className="p-6 border-t space-y-2">
                  <Link href="/features" onClick={onClose} className="block text-sm text-muted-foreground hover:text-foreground">
                    Features
                  </Link>
                  <Link href="/how-it-works" onClick={onClose} className="block text-sm text-muted-foreground hover:text-foreground">
                    How it Works
                  </Link>
                  <Link href="/about" onClick={onClose} className="block text-sm text-muted-foreground hover:text-foreground">
                    About
                  </Link>
                  <Link href="/contact" onClick={onClose} className="block text-sm text-muted-foreground hover:text-foreground">
                    Contact
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
