import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle } from 'lucide-react'
import React from 'react'

const mockIssues = [
  { id: 1, issueType: "Payment Delay", description: "Late payment for January", issueDate: "2024-01-25" },
  { id: 2, issueType: "Document Missing", description: "Income proof not submitted", issueDate: "2024-02-10" },
]

export default function Issues() {
  return (
    <Card className="w-full mt-6 ">
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-lg md:text-xl">Active Issues</CardTitle>
        <CardDescription className="text-sm md:text-base">Issues that require your attention</CardDescription>
      </CardHeader>
      <CardContent className="p-4 md:p-6">
        <div className="space-y-4">
          {mockIssues.map((issue) => (
            <div key={issue.id} className="flex items-start space-x-3 p-3 md:p-4 border rounded-lg bg-destructive/10">
              <AlertTriangle className="h-4 w-4 md:h-5 md:w-5 text-destructive mt-1" />
              <div>
                <h4 className="text-sm md:text-base font-semibold">{issue.issueType}</h4>
                <p className="text-xs md:text-sm text-muted-foreground">{issue.description}</p>
                <p className="text-xs text-muted-foreground mt-1">Reported on: {issue.issueDate}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

