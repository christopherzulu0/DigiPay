"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"

export function ContributionTracker() {
  const [goal, setGoal] = useState(1000)
  const [contributed, setContributed] = useState(500)
  const [newContribution, setNewContribution] = useState("")

  const handleGoalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setGoal(Number(e.target.value))
  }

  const handleContribution = () => {
    const amount = Number(newContribution)
    if (amount > 0) {
      setContributed((prev) => prev + amount)
      setNewContribution("")
    }
  }

  const progress = (contributed / goal) * 100

  return (
    <Card>
      <CardHeader>
        <CardTitle>Contribution Tracker</CardTitle>
        <CardDescription>Track your progress towards your contribution goal</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="goal">Contribution Goal</Label>
          <Input id="goal" type="number" value={goal} onChange={handleGoalChange} className="mt-1" />
        </div>
        <div>
          <Label>Progress</Label>
          <Progress value={progress} className="mt-1" />
          <p className="text-sm text-muted-foreground mt-1">
            ${contributed} of ${goal} ({progress.toFixed(2)}%)
          </p>
        </div>
        <div>
          <Label htmlFor="contribution">Make a Contribution</Label>
          <div className="flex mt-1">
            <Input
              id="contribution"
              type="number"
              value={newContribution}
              onChange={(e) => setNewContribution(e.target.value)}
              className="mr-2"
            />
            <Button onClick={handleContribution}>Contribute</Button>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <p className="text-sm text-muted-foreground">
          Keep up the good work! You're ${goal - contributed} away from your goal.
        </p>
      </CardFooter>
    </Card>
  )
}

