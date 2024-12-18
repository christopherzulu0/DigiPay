import Link from 'next/link'
import { Button } from "@/components/ui/button"

export default function RegistrationSuccess() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md text-center">
        <h2 className="text-2xl font-bold mb-4">Registration Successful!</h2>
        <p className="mb-6">Your account has been created successfully. You can now sign in to access your dashboard.</p>
        <Button asChild>
          <Link href="/auth/signin">Go to Sign In</Link>
        </Button>
      </div>
    </div>
  )
}

