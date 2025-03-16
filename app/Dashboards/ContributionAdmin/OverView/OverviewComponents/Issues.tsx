import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle } from 'lucide-react'
import React from 'react'

const mockIssues = [
  { id: 1, issueType: "Payment Delay", description: "Late payment for January", issueDate: "2024-01-25" },
  { id: 2, issueType: "Document Missing", description: "Income proof not submitted", issueDate: "2024-02-10" },
]

export default function Issues() {
  return (
    <Card className="w-full mt-4 sm:mt-6 overflow-hidden">
      <CardHeader className="p-3 sm:p-4 md:p-6">
        <CardTitle className="text-base sm:text-lg md:text-xl truncate">Active Issues</CardTitle>
        <CardDescription className="text-xs sm:text-sm md:text-base">Issues that require your attention</CardDescription>
      </CardHeader>
      <CardContent className="p-3 sm:p-4 md:p-6">
        <div className="space-y-3 sm:space-y-4">
          {mockIssues.map((issue) => (
            <div key={issue.id} className="flex items-start space-x-2 sm:space-x-3 p-2 sm:p-3 md:p-4 border rounded-lg bg-destructive/10 overflow-hidden">
              <AlertTriangle className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-destructive mt-0.5 sm:mt-1 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <h4 className="text-sm sm:text-base font-semibold truncate">{issue.issueType}</h4>
                <p className="text-xs sm:text-sm text-muted-foreground truncate">{issue.description}</p>
                <p className="text-xs text-muted-foreground mt-1 truncate">Reported on: {issue.issueDate}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

