'use client'

import React, { useState, useEffect, useRef, Suspense } from 'react'
import { getSession, signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { motion, useAnimation, useInView } from 'framer-motion'
import { Loader2, ArrowRight, Mail, Lock, Github, Eye, EyeOff, CheckCircle2 } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useSession } from 'next-auth/react'

export default function SignIn() {
  const { data: session, status } = useSession()
  const router = useRouter()

  

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SignInContent />
    </Suspense>
  )
}

function SignInContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [error, setError] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [lastLogin, setLastLogin] = useState<string | null>(null)
  const [email, setEmail] = useState(searchParams?.get('email') || '')
  const [password, setPassword] = useState('')
  const [passwordStrength, setPasswordStrength] = useState(0)
  const [recentLogins, setRecentLogins] = useState<Array<{
    location: string
    time: string
    device: string
  }>>([])

  useEffect(() => {
    const lastLoginTime = localStorage.getItem('lastLoginTime')
    if (lastLoginTime) {
      const date = new Date(lastLoginTime)
      setLastLogin(date.toLocaleDateString())
    }

    // Simulated recent login detection
    const detectedLocation = "San Francisco, CA"
    if (detectedLocation) {
      setRecentLogins([{
        location: detectedLocation,
        time: new Date().toISOString(),
        device: "Chrome on MacOS"
      }])
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const result = await signIn('credentials', {
        email: email,
        password: password,
        redirect: false,
      });

      console.log('SignIn Result:', result);

      if (result?.error) {
        setError(result.error);
        return;
      }

      // Wait for the session to be established
      const session = await getSession();
      console.log('Session after sign in:', session);

      if (session?.user?.role) {
        // Redirect based on role
        switch (session.user.role) {
          case 'MEMBER':
            router.push('/Dashboards/Member');
            break;
          case 'ADMIN':
            router.push('/Dashboards/Admin');
            break;
          case 'KYC_APPROVER':
            router.push('/Dashboards/KycApprover');
            break;
          case 'LOAN_APPROVER':
            router.push('/Dashboards/LoanApprover');
            break;
          // case 'CONTRIBUTION_APPROVER':
          //   router.push('/Dashboards/Admin');
          //   break;
          // ... other roles ...
          default:
            setError('Invalid user role');
        }
      } else {
        setError('Session not established properly');
      }
    } catch (error) {
      console.error('Sign in error:', error);
      setError('An error occurred during sign in');
    } finally {
      setIsLoading(false);
    }
  };

  const updatePasswordStrength = (password: string) => {
    let strength = 0
    if (password.length >= 8) strength += 25
    if (password.match(/[A-Z]/)) strength += 25
    if (password.match(/[0-9]/)) strength += 25
    if (password.match(/[^A-Za-z0-9]/)) strength += 25
    setPasswordStrength(strength)
  }

  const controls = useAnimation()
  const ref = useRef(null)
  const isInView = useInView(ref)

  useEffect(() => {
    if (isInView) {
      controls.start('visible')
    }
  }, [controls, isInView])

  return (
    <div className="relative flex min-h-screen overflow-hidden">
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-muted/50 to-background animate-gradient" />
        <div className="absolute inset-0 bg-noise opacity-[0.03]" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-float-delayed" />
        
        <div className="absolute inset-0">
          <svg className="absolute w-full h-full opacity-[0.02]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="circles" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
                <circle cx="16" cy="16" r="1.5" fill="currentColor" />
              </pattern>
              <pattern id="grid" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M0 .5H31.5V32" fill="none" stroke="currentColor" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
            <rect width="100%" height="100%" fill="url(#circles)" />
          </svg>
        </div>

        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 50 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-primary/20 rounded-full"
              initial={{
                x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
                y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1000),
                scale: Math.random() * 0.5 + 0.5,
              }}
              animate={{
                x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
                y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1000),
                scale: Math.random() * 0.5 + 0.5,
              }}
              transition={{
                duration: Math.random() * 10 + 20,
                repeat: Infinity,
                repeatType: "reverse",
              }}
            />
          ))}
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 relative">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={controls}
          variants={{
            visible: { opacity: 1, y: 0 },
          }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-[440px]"
        >
          <Card className="border-none shadow-2xl bg-gradient-to-b from-card/50 to-card backdrop-blur-xl">
            {lastLogin && (
              <div className="absolute -top-12 left-0 right-0">
                <Alert variant="default" className="bg-card/80 backdrop-blur-lg border-none">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <AlertDescription>
                    Last login: {lastLogin}
                  </AlertDescription>
                </Alert>
              </div>
            )}

            <CardHeader className="space-y-4 pb-6">
              <div className="space-y-2">
                <CardTitle className="text-3xl font-bold tracking-tighter text-center">
                  Welcome back
                </CardTitle>
                <CardDescription className="text-center text-base">
                  Enter your credentials to access your account
                </CardDescription>
              </div>
              
              <div className="flex justify-center gap-4">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" className="w-full relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <Github className="mr-2 h-5 w-5" />
                        <span>GitHub</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Sign in with GitHub</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" className="w-full relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <svg className="h-5 w-5 mr-2" aria-hidden="true" viewBox="0 0 24 24">
                          <path
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            fill="#4285F4"
                          />
                          <path
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            fill="#34A853"
                          />
                          <path
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            fill="#FBBC05"
                          />
                          <path
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            fill="#EA4335"
                          />
                        </svg>
                        <span>Google</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Sign in with Google</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator className="w-full" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">
                    Email
                  </Label>
                  <div className="relative group">
                    <Mail className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground transition-colors group-hover:text-primary" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                      className="pl-10 transition-colors group-hover:border-primary"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium">
                    Password
                  </Label>
                  <div className="relative group">
                    <Lock className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground transition-colors group-hover:text-primary" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        updatePasswordStrength(e.target.value)
                      }}
                      required
                      autoComplete="current-password"
                      className="pl-10 pr-10 transition-colors group-hover:border-primary"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-1 top-1 h-8 w-8 p-0 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5 text-muted-foreground hover:text-primary transition-colors" />
                      ) : (
                        <Eye className="h-5 w-5 text-muted-foreground hover:text-primary transition-colors" />
                      )}
                      <span className="sr-only">
                        {showPassword ? "Hide password" : "Show password"}
                      </span>
                    </Button>
                  </div>
                  <Progress value={passwordStrength} className="h-1" />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="remember"
                      checked={rememberMe}
                      onCheckedChange={setRememberMe}
                    />
                    <Label htmlFor="remember" className="text-sm text-muted-foreground">
                      Remember me
                    </Label>
                  </div>
                  <Link 
                    href="/auth/forgot-password" 
                    className="text-sm text-primary hover:underline underline-offset-4"
                  >
                    Forgot password?
                  </Link>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm text-center"
                  >
                    {error}
                  </motion.div>
                )}

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  {isLoading ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center"
                    >
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center"
                    >
                      Sign in
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                    </motion.div>
                  )}
                </Button>
              </form>

              {recentLogins.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-6 p-4 rounded-lg bg-muted/50"
                >
                  <h3 className="text-sm font-medium mb-2">Recent Activity</h3>
                  {recentLogins.map((login, index) => (
                    <div key={index} className="text-xs text-muted-foreground flex justify-between items-center">
                      <span>{login.location}</span>
                      <span>{login.device}</span>
                    </div>
                  ))}
                </motion.div>
              )}
            </CardContent>

            <CardFooter className="flex flex-col gap-4 text-center">
              <div className="text-sm text-muted-foreground">
                Don't have an account?{' '}
                <Link 
                  href="/auth/signup" 
                  className="text-primary font-medium hover:underline underline-offset-4 transition-colors"
                >
                  Sign up
                </Link>
              </div>
              <div className="text-xs text-muted-foreground/60">
                By continuing, you agree to our{' '}
                <Link href="/terms" className="hover:underline underline-offset-4">Terms of Service</Link>
                {' '}and{' '}
                <Link href="/privacy" className="hover:underline underline-offset-4">Privacy Policy</Link>
              </div>
            </CardFooter>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

