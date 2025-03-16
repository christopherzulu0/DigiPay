"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users } from "lucide-react"

type Group = {
  id: string
  name: string
  description: string
  memberCount: number
  monthlyContribution: number
}

const mockGroups: Group[] = [
  {
    id: "1",
    name: "Community Savers",
    description: "A group focused on helping members save for big purchases.",
    memberCount: 50,
    monthlyContribution: 100,
  },
  {
    id: "2",
    name: "Small Business Support",
    description: "Providing loans and support for small business owners.",
    memberCount: 75,
    monthlyContribution: 200,
  },
  {
    id: "3",
    name: "Education Fund",
    description: "Saving and providing loans for educational purposes.",
    memberCount: 100,
    monthlyContribution: 150,
  },
]

export function JoinGroupForm({ groupId }: { groupId?: string }) {
  const [isLoading, setIsLoading] = useState(false)
  const [group, setGroup] = useState<Group | null>(null)

  useEffect(() => {
    if (groupId) {
      // In a real application, you would fetch the group details from an API
      const foundGroup = mockGroups.find((g) => g.id === groupId)
      setGroup(foundGroup || null)
    }
  }, [groupId])

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)
    // Simulating form submission
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsLoading(false)
    alert("Successfully joined the group!")
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl flex items-center">
          <Users className="mr-2 h-6 w-6" />
          Join {group ? group.name : "a Cooperative Group"}
        </CardTitle>
        <CardDescription>
          {group
            ? `Join ${group.name} and start contributing to your financial goals.`
            : "Enter the invite code to join an existing group."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-6">
          {group && (
            <div className="space-y-2">
              <p>
                <strong>Description:</strong> {group.description}
              </p>
              <p>
                <strong>Members:</strong> {group.memberCount}
              </p>
              <p>
                <strong>Monthly Contribution:</strong> ${group.monthlyContribution}
              </p>
            </div>
          )}
          {!group && (
            <div className="space-y-2">
              <Label htmlFor="inviteCode">Invite Code</Label>
              <Input id="inviteCode" name="inviteCode" placeholder="Enter invite code" required />
            </div>
          )}
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Joining..." : "Join Group"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

