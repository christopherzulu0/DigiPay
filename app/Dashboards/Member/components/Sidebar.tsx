'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser, useClerk, UserButton } from '@clerk/nextjs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { 
  Briefcase, 
  CreditCard, 
  DollarSign, 
  HelpCircle, 
  Home, 
  Moon, 
  Plus, 
  Settings, 
  Sun, 
  User, 
  Users, 
  Bell, 
  LogOut, 
  ChevronRight, 
  ChevronLeft, 
  Search, 
  Calendar, 
  MessageCircle, 
  Star, 
  Globe, 
  Loader2, 
  HandCoins, 
  UserPen, 
  Link as LucideLink, 
  NotebookTabs 
} from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const { user } = useUser(); // Replace useSession with useUser
  const { signOut } = useClerk(); // Replace signOut from NextAuth with Clerk's signOut
  const [userDetails, setUserDetails] = useState<any>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [notifications, setNotifications] = useState(3);
  const [creditScore, setCreditScore] = useState(720);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [language, setLanguage] = useState('en');
  const [isLoading, setIsLoading] = useState(false);

  const pathname = usePathname()

  useEffect(() => {
    const fetchUserDetails = async () => {
      if (user?.id) {
        try {
          const response = await fetch(`/api/users/${user.id}`);
          const data = await response.json();
          setUserDetails(data);
        } catch (error) {
          console.error('Error fetching user details:', error);
        }
      }
    };

    fetchUserDetails();
  }, [user]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const mainItems = [
    { name: 'Overview', icon: Home, url: '/Dashboards/Member' },
    { name: 'My Loans', icon: CreditCard, url: '/Dashboards/Member/Loans' },
    { name: 'Payments', icon: DollarSign, url: '/Dashboards/Member/Payments' },
    { name: 'Apply for Loan', icon: Plus, url: '/Dashboards/Member/Apply' },
    { name: 'Switch to Admin', icon: User, url: '/Dashboards/Admin' },
  ]

  const additionalItems = [
    { name: 'Profile', icon: UserPen, url: '/Dashboards/Member/Profile' },
    { name: 'Contributions', icon: HandCoins, url: '/Dashboards/Member/Contributions' },
    { name: 'Kyc', icon: NotebookTabs, url: '/Dashboards/Member/Kyc' },
    { name: 'Dependents', icon: Users, url: '/Dashboards/Member/Dependents' },
    { name: 'Linked Accounts', icon: LucideLink, url: '/Dashboards/Member/Accounts' },
    { name: 'Credit Rating', icon: CreditCard, url: '/Dashboards/Member/Rating' },
  ]

  const quickActions = [
    { name: 'Make a Payment', icon: DollarSign, action: () => console.log('Make a Payment') },
    { name: 'Check Loan Status', icon: CreditCard, action: () => console.log('Check Loan Status') },
  ];

  const handleSignOut = async () => {
    try {
      setIsLoading(true);
      await signOut(); // Use Clerk's signOut function
      window.location.href = '/sign-in'; // Redirect to sign-in page
    } catch (error) {
      console.error('Error signing out:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <aside className={`bg-white dark:bg-gray-800 p-4 shadow-md flex flex-col transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20' : 'w-64'}`}>
      <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-4'} mb-6`}>
        <Popover>
          <PopoverTrigger asChild>
            {/* <Avatar className="cursor-pointer">
              {user ? (
                <>
                  <AvatarImage
                    src={userDetails?.nrcPassportImage || user.imageUrl || `https://ui-avatars.com/api/?name=${user.fullName}`}
                    alt={user.fullName || 'User'}
                  />
                  <AvatarFallback>
                    {user.fullName?.split(' ').map((n) => n[0]).join('') || '??'}
                  </AvatarFallback>
                </>
              ) : (
                <AvatarFallback>
                  <User className="h-4 w-4" />
                </AvatarFallback>
              )}
            </Avatar> */}
            <UserButton/>
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <div className="grid gap-4">
              <div className="space-y-2">
                <h4 className="font-medium leading-none">
                  {user?.fullName || 'Loading...'}
                </h4>
                <p className="text-sm text-muted-foreground">
                  {user?.primaryEmailAddress?.emailAddress || 'Loading...'}
                </p>
              </div>
              {userDetails && (
                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Member ID:</span>
                    <span className="text-sm">{userDetails.memberId}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Status:</span>
                    <Badge
                      variant={
                        userDetails.status === 'APPROVED' ? 'success' :
                        userDetails.status === 'PENDING' ? 'default' : 'destructive'
                      }
                    >
                      {userDetails.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Role:</span>
                    <span className="text-sm">{userDetails.role}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Joined:</span>
                    <span className="text-sm">
                      {new Date(userDetails.joinedDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )}
              <Separator />
              <div className="flex justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab('profile')}
                >
                  View Profile
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSignOut}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <LogOut className="h-4 w-4" />
                  )}
                  {!isCollapsed && (
                    <span className="ml-2">
                      {isLoading ? 'Signing out...' : 'Logout'}
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
        {!isCollapsed && user && (
          <div>
            <h2 className="font-semibold dark:text-white">{user.fullName}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user.primaryEmailAddress?.emailAddress}</p>
          </div>
        )}
      </div>

      {!isCollapsed && (
        <div className="mb-4">
          <Input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
      )}

      <ScrollArea className="flex-grow">
        <nav className="space-y-1">
          {mainItems.map((item) => (
            <TooltipProvider key={item.url}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link href={item.url}>
                    <Button
                      variant={pathname === item.url ? 'secondary' : 'ghost'}
                      className={`w-full justify-start ${isCollapsed ? 'px-2' : ''}`}
                    >
                      <item.icon className={`h-4 w-4 ${isCollapsed ? '' : 'mr-2'}`} />
                      {!isCollapsed && item.name}
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p>{item.name}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ))}

          <Separator className="my-4" />

          {additionalItems.map((item) => (
            <TooltipProvider key={item.url}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link href={item.url}>
                    <Button
                      variant={pathname === item.url ? 'secondary' : 'ghost'}
                      className={`w-full justify-start ${isCollapsed ? 'px-2' : ''}`}
                    >
                      <item.icon className={`h-4 w-4 ${isCollapsed ? '' : 'mr-2'}`} />
                      {!isCollapsed && item.name}
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p>{item.name}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ))}
        </nav>

        {/* {!isCollapsed && (
          <>
            <Separator className="my-4" />
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Credit Score</Label>
                <Progress value={creditScore / 10} className="mt-2" />
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{creditScore} / 1000</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Quick Actions</Label>
                {quickActions.map((action, index) => (
                  <Button key={index} variant="outline" className="w-full justify-start mt-2" onClick={action.action}>
                    <action.icon className="mr-2 h-4 w-4" />
                    {action.name}
                  </Button>
                ))}
              </div>
              <div>
                <Label className="text-sm font-medium">Important Dates</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start mt-2">
                      <Calendar className="mr-2 h-4 w-4" />
                      {selectedDate ? selectedDate.toDateString() : 'Select a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <CalendarComponent
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </>
        )} */}
      </ScrollArea>

      {/* <div className="mt-auto pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className={`flex items-center ${isCollapsed ? 'flex-col space-y-2' : 'justify-between'}`}>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="sm" onClick={() => setActiveTab('notifications')}>
                  <Bell className="h-4 w-4" />
                  {!isCollapsed && (
                    <>
                      <span className="ml-2">Notifications</span>
                      {notifications > 0 && (
                        <Badge variant="destructive" className="ml-auto">
                          {notifications}
                        </Badge>
                      )}
                    </>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>Notifications ({notifications})</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <div className={`mt-4 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          {!isCollapsed && (
            <>
              <Label htmlFor="dark-mode" className="flex items-center cursor-pointer">
                <Sun className="h-4 w-4 mr-2" />
                <Switch id="dark-mode" checked={darkMode} onCheckedChange={setDarkMode} />
                <Moon className="h-4 w-4 ml-2" />
              </Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-[100px]">
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Español</SelectItem>
                  <SelectItem value="fr">Français</SelectItem>
                </SelectContent>
              </Select>
            </>
          )}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="sm" onClick={() => setIsCollapsed(!isCollapsed)}>
                  {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>{isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div> */}
    </aside>
  );
}