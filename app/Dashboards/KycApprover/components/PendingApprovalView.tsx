'use client'

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Users, AlertCircle, X } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface PendingMembership {
  cooperativeId: number;
  cooperativeName: string;
  description?: string;
  monthlyContribution?: number;
  requestDate?: string;
}

interface PendingApprovalViewProps {
  cooperativeName: string | null;
  pendingMembership?: PendingMembership | null;
}

export default function PendingApprovalView({ cooperativeName, pendingMembership }: PendingApprovalViewProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [requestCancelled, setRequestCancelled] = useState(false);
  
  const handleCancelRequest = async () => {
    if (!pendingMembership?.cooperativeId) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`/api/cooperative/groups/${pendingMembership.cooperativeId}/cancel-request`, {
        method: 'POST',
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to cancel request');
      }
      
      toast({
        title: "Request cancelled",
        description: "Your membership request has been cancelled.",
      });
      
      // Set local state to show the user their request was cancelled
      setRequestCancelled(true);
      
      // Redirect to the Member dashboard after a short delay
      setTimeout(() => {
        router.push('/Dashboards/Member');
      }, 1500);
    } catch (error) {
      console.error('Error cancelling request:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to cancel request. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // If the request has been cancelled, show a success message
  if (requestCancelled) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Request Cancelled</CardTitle>
            <CardDescription className="text-center">
              Your membership request has been cancelled successfully
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-green-100 p-4 rounded-full">
                <Users className="h-12 w-12 text-green-600" />
              </div>
            </div>
            
            <p className="text-center text-muted-foreground">
              You can now join a different cooperative group.
            </p>
            
            <div className="flex flex-col space-y-3 pt-4">
              <Button 
                onClick={() => router.push('/')}
                className="w-full"
              >
                <Users className="mr-2 h-4 w-4" />
                Return to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  // Default view for pending approval
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center">Membership Pending</CardTitle>
          <CardDescription className="text-center">
            Your request is awaiting approval
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-yellow-100 p-4 rounded-full">
              <Clock className="h-12 w-12 text-yellow-600" />
            </div>
          </div>
          
          <p className="text-center text-muted-foreground">
            Your request to join <span className="font-medium">{cooperativeName || 'a cooperative'}</span> is currently pending approval.
          </p>
          
          {pendingMembership?.monthlyContribution && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4 my-4">
              <h3 className="font-medium text-blue-800 mb-1">Cooperative Details</h3>
              <p className="text-sm text-blue-800 mb-2">
                <span className="font-medium">Monthly Contribution:</span> ZMK {pendingMembership.monthlyContribution}
              </p>
              {pendingMembership.description && (
                <p className="text-sm text-blue-800">
                  <span className="font-medium">Description:</span> {pendingMembership.description}
                </p>
              )}
            </div>
          )}
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 my-4">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
              <p className="text-sm text-yellow-800">
                The cooperative administrator will review your request soon. You'll receive a notification once your membership is approved.
              </p>
            </div>
          </div>
          
          <div className="flex flex-col space-y-3 pt-4">
            <Button 
              onClick={() => router.push('/Dashboards/Member/JoinCooperative')}
              variant="outline"
              className="w-full"
            >
              <Users className="mr-2 h-4 w-4" />
              View Available Cooperatives
            </Button>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button 
                  variant="destructive"
                  className="w-full"
                >
                  <X className="mr-2 h-4 w-4" />
                  Cancel Request
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel Membership Request?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to cancel your request to join {cooperativeName || 'this cooperative'}? 
                    You can always apply again later.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>No, Keep Request</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={handleCancelRequest}
                    disabled={isLoading}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {isLoading ? 'Cancelling...' : 'Yes, Cancel Request'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 