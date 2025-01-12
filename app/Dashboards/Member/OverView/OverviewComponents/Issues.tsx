import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle } from 'lucide-react'
import React from 'react'



const mockIssues = [
    { id: 1, issueType: "Payment Delay", description: "Late payment for January", issueDate: "2024-01-25" },
    { id: 2, issueType: "Document Missing", description: "Income proof not submitted", issueDate: "2024-02-10" },
  ]
  
export default function Issues() {
  return (
   <>
    <Card>
          <CardHeader>
            <CardTitle>Active Issues</CardTitle>
            <CardDescription>Issues that require your attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockIssues.map((issue) => (
                <div key={issue.id} className="flex items-start space-x-4 p-4 border rounded-lg bg-destructive/10">
                  <AlertTriangle className="h-5 w-5 text-destructive mt-1" />
                  <div>
                    <h4 className="font-semibold">{issue.issueType}</h4>
                    <p className="text-sm text-muted-foreground">{issue.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">Reported on: {issue.issueDate}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
   </>
  )
}
