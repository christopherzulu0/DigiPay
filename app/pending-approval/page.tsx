export default function PendingApproval() {
return(
    <></>
)
}


// 'use client'
//
// import { useSession } from "next-auth/react"
// import { useRouter } from "next/navigation"
// import { useEffect } from "react"
// import { Card } from "@/components/ui/card"
// import { Button } from "@/components/ui/button"
// import { Loader2 } from "lucide-react"
//
// export default function PendingApproval() {
//   const { data: session, status } = useSession()
//   const router = useRouter()
//
//   useEffect(() => {
//     if (status === 'unauthenticated') {
//       router.push('/auth/signin')
//     }
//   }, [status, router])
//
//   if (status === 'loading') {
//     return (
//       <div className="flex items-center justify-center min-h-screen">
//         <Loader2 className="h-8 w-8 animate-spin" />
//       </div>
//     )
//   }
//
//   return (
//     <div className="flex items-center justify-center min-h-screen bg-gray-100">
//       <Card className="max-w-md p-8 text-center">
//         <h1 className="text-2xl font-bold mb-4">Account Pending Approval</h1>
//         <p className="text-gray-600 mb-6">
//           Your account is currently under review. You will be notified via email once your account has been approved.
//         </p>
//         <div className="space-y-4">
//           <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
//             <Loader2 className="h-4 w-4 animate-spin" />
//             <span>Status: Pending Review</span>
//           </div>
//           <Button
//             variant="outline"
//             onClick={() => router.push('/auth/signin')}
//           >
//             Back to Sign In
//           </Button>
//         </div>
//       </Card>
//     </div>
//   )
// }