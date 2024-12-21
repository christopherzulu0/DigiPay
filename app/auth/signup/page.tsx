'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from 'next/link'
import { ChevronRight, Mail, Lock, User, Phone, MapPin, Calendar, CheckCircle2, AlertCircle } from 'lucide-react'
import { signIn, getSession } from 'next-auth/react'

interface RegistrationData {
  email: string
  password: string
  firstName: string
  lastName: string
  nrcPassportNumber: string
  residentialAddress: string
  gender: string
  dob: Date
  primaryContact: string
}

const inputFields = [
  { name: 'firstName', label: 'First Name', icon: User, type: 'text' },
  { name: 'lastName', label: 'Last Name', icon: User, type: 'text' },
  { name: 'email', label: 'Email', icon: Mail, type: 'email' },
  { name: 'password', label: 'Password', icon: Lock, type: 'password' },
  { name: 'nrcPassportNumber', label: 'NRC/Passport', icon: User, type: 'text' },
  { name: 'primaryContact', label: 'Contact', icon: Phone, type: 'tel' },
  { name: 'dob', label: 'Date of Birth', icon: Calendar, type: 'date' },
  { name: 'residentialAddress', label: 'Address', icon: MapPin, type: 'text' },
]

interface Particle {
  x: number;
  y: number;
  scale: number;
}

export default function SignUp() {
  const router = useRouter()
  const [error, setError] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState<RegistrationData>({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    nrcPassportNumber: '',
    residentialAddress: '',
    gender: '',
    dob: new Date(),
    primaryContact: '',
  })

  const [particles, setParticles] = useState<Particle[]>([])

  useEffect(() => {
    const newParticles: Particle[] = Array.from({ length: 50 }, () => ({
      x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
      y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1000),
      scale: Math.random() * 0.5 + 0.5,
    }))
    setParticles(newParticles)
  }, [])

  const validateForm = (data: RegistrationData): string | null => {
    const requiredFields = [
      { field: 'email', label: 'Email' },
      { field: 'password', label: 'Password' },
      { field: 'firstName', label: 'First Name' },
      { field: 'lastName', label: 'Last Name' },
      { field: 'nrcPassportNumber', label: 'NRC/Passport Number' },
      { field: 'primaryContact', label: 'Contact Number' },
      { field: 'gender', label: 'Gender' },
      { field: 'dob', label: 'Date of Birth' },
      { field: 'residentialAddress', label: 'Residential Address' }
    ]

    for (const { field, label } of requiredFields) {
      const value = data[field as keyof RegistrationData]
      if (!value || (typeof value === 'string' && value.trim() === '')) {
        return `Please fill in ${label}`
      }
    }

    if (!data.email.includes('@')) {
      return 'Please enter a valid email address'
    }
    if (data.password.length < 8) {
      return 'Password must be at least 8 characters long'
    }
    return null
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    // Only proceed with submission if we're on the last step
    if (currentStep !== 2) {
      return;
    }

    const validationError = validateForm(formData);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true)
    setError('')

    try {
      // First, register the user
      const registerResponse = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!registerResponse.ok) {
        const errorData = await registerResponse.json();
        throw new Error(errorData.error || 'Registration failed');
      }

      // After successful registration, attempt to sign in
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
        return;
      }

      // Get session and redirect based on role
      const session = await getSession();
      console.log('Session after sign in:', session);

      if (session?.user?.role) {
        switch (session.user.role) {
          case 'ADMIN':
            router.push('/Dashboards/Admin');
            break;
          case 'KYC_APPROVER':
            router.push('/Dashboards/KycApprover');
            break;
          case 'LOAN_APPROVER':
            router.push('/Dashboards/LoanApprover');
            break;
          case 'MEMBER':
            router.push('/Dashboards/Member');
            break;
          default:
            router.push('/');
        }
      } else {
        setError('Account created successfully. Please wait for admin approval.');
        router.push('/auth/signin');
      }
    } catch (error) {
      console.error('Registration/Sign in error:', error);
      setError(error instanceof Error ? error.message : 'An error occurred during registration');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = () => {
    const stepFields = [
      [
        { field: 'firstName', label: 'First Name' },
        { field: 'lastName', label: 'Last Name' },
        { field: 'email', label: 'Email' }
      ],
      [
        { field: 'password', label: 'Password' },
        { field: 'nrcPassportNumber', label: 'NRC/Passport Number' },
        { field: 'primaryContact', label: 'Contact Number' },
        { field: 'gender', label: 'Gender' }
      ],
      [
        { field: 'dob', label: 'Date of Birth' },
        { field: 'residentialAddress', label: 'Residential Address' }
      ]
    ]
    
    const currentFields = stepFields[currentStep]
    let hasError = false

    // Check each field in the current step
    for (const { field, label } of currentFields) {
      const value = formData[field as keyof RegistrationData]
      
      // Skip validation for non-empty gender field
      if (field === 'gender' && value) continue

      // Email validation
      if (field === 'email') {
        if (!value || typeof value !== 'string' || !value.includes('@')) {
          setError('Please enter a valid email address')
          hasError = true
          break
        }
        continue
      }

      // Password validation
      if (field === 'password') {
        if (!value || typeof value !== 'string' || value.length < 8) {
          setError('Password must be at least 8 characters long')
          hasError = true
          break
        }
        continue
      }

      // Date of Birth validation
      if (field === 'dob') {
        if (!(value instanceof Date) || isNaN(value.getTime())) {
          setError('Please enter a valid date of birth')
          hasError = true
          break
        }
        continue
      }

      // General empty field validation
      if (!value || (typeof value === 'string' && value.trim() === '')) {
        setError(`Please fill in ${label}`)
        hasError = true
        break
      }
    }
    
    if (!hasError) {
      setCurrentStep(currentStep + 1)
      setError('')
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1)
    setError('')
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    if (name === 'dob') {
      setFormData({ ...formData, [name]: new Date(value) })
    } else {
      setFormData({ ...formData, [name]: value })
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-500 to-indigo-600 flex items-center justify-center p-4 relative overflow-hidden">
      {particles.map((particle, index) => (
        <motion.div
          key={index}
          className="absolute w-1 h-1 bg-primary/20 rounded-full"
          initial={{
            x: particle.x,
            y: particle.y,
            scale: particle.scale,
          }}
          animate={{
            x: particle.x + Math.random() * 100 - 50,
            y: particle.y + Math.random() * 100 - 50,
          }}
          transition={{
            duration: Math.random() * 2 + 2,
            repeat: Infinity,
            repeatType: "reverse",
          }}
        />
      ))}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="bg-white/90 backdrop-blur-sm shadow-2xl rounded-3xl overflow-hidden border border-white/20">
          <div className="p-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-2 text-center">Join Us</h2>
            <p className="text-gray-600 text-center mb-6">Create your account in just a few steps</p>
            <div className="flex justify-between mb-8 relative">
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 -translate-y-1/2 z-0"></div>
              {[0, 1, 2].map((step) => (
                <div key={step} className="flex flex-col items-center relative z-10">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                      step <= currentStep ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white scale-110' : 'bg-white text-gray-400 border-2 border-gray-200'
                    }`}
                  >
                    {step < currentStep ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : (
                      <span>{step + 1}</span>
                    )}
                  </div>
                  <div className="text-xs mt-2 font-medium text-gray-500">Step {step + 1}</div>
                </div>
              ))}
            </div>
            <form onSubmit={handleSubmit}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {currentStep === 0 && (
                    <div className="space-y-4">
                      {inputFields.slice(0, 3).map((field) => (
                        <InputField
                          key={field.name}
                          icon={<field.icon size={18} />}
                          label={field.label}
                          id={field.name}
                          type={field.type}
                          value={formData[field.name as keyof RegistrationData] as string}
                          onChange={handleChange}
                          required
                        />
                      ))}
                    </div>
                  )}
                  {currentStep === 1 && (
                    <div className="space-y-4">
                      {inputFields.slice(3, 6).map((field) => (
                        <InputField
                          key={field.name}
                          icon={<field.icon size={18} />}
                          label={field.label}
                          id={field.name}
                          type={field.type}
                          value={formData[field.name as keyof RegistrationData] as string}
                          onChange={handleChange}
                          required
                        />
                      ))}
                      <div className="space-y-2">
                        <Label htmlFor="gender" className="text-sm font-medium text-gray-700">Gender</Label>
                        <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                  {currentStep === 2 && (
                    <div className="space-y-4">
                      {inputFields.slice(6).map((field) => (
                        <InputField
                          key={field.name}
                          icon={<field.icon size={18} />}
                          label={field.label}
                          id={field.name}
                          type={field.type}
                          value={field.name === 'dob' ? (formData.dob as Date).toISOString().split('T')[0] : formData[field.name as keyof RegistrationData] as string}
                          onChange={handleChange}
                          required
                        />
                      ))}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
              {error && (
                <motion.div 
                  className="mt-4 p-3 text-sm text-red-600 bg-red-100 rounded-lg flex items-center"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                  {error}
                </motion.div>
              )}
              <div className="mt-6 flex justify-between">
                {currentStep > 0 && (
                  <Button
                    type="button"
                    onClick={handlePrevious}
                    className="bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors duration-300"
                  >
                    Previous
                  </Button>
                )}
                {currentStep < 2 ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    className={`ml-auto bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 transition-all duration-300 ${currentStep === 0 && 'w-full'}`}
                  >
                    Next
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button 
                    type="submit" 
                    className="ml-auto bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 transition-all duration-300"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Creating account...' : 'Create account'}
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </div>
            </form>
          </div>
          <div className="bg-gray-50 p-4">
            <p className="text-center text-sm text-gray-600">
              Already have an account?{' '}
              <Link href="/auth/signin" className="text-indigo-600 hover:underline font-medium transition-colors duration-300">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

interface InputFieldProps {
  icon: React.ReactNode;
  label: string;
  id: string;
  [key: string]: any;
}

function InputField({ icon, label, id, ...props }: InputFieldProps) {
  return (
    <div className="space-y-1">
      <Label htmlFor={id} className="text-sm font-medium text-gray-700">{label}</Label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
          {icon}
        </div>
        <Input 
          id={id}
          name={id}
          {...props} 
          className="pl-10 w-full h-10 text-sm rounded-lg border-gray-300 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300" 
        />
      </div>
    </div>
  )
}

