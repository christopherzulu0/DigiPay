import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, PlusCircle, Pencil, Trash2, CheckCircle, XCircle, DollarSign } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Label } from "@/components/ui/label"

/**
 * MonthlyContributionSettings Component
 *
 * This component handles the CRUD operations for monthly contribution settings.
 * It allows administrators to:
 * 1. View the current monthly contribution
 * 2. Set a new monthly contribution
 * 3. Update the existing monthly contribution
 * 4. Delete the monthly contribution
 */
interface MonthlyContributionSettingsProps {
  cooperativeId: string;
}

export function MonthlyContributionSettings({ cooperativeId }: MonthlyContributionSettingsProps) {
  const [editMode, setEditMode] = useState(false)
  const [newAmount, setNewAmount] = useState("")
  const [currentAmount, setCurrentAmount] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchCurrentAmount()
  }, [cooperativeId])

  const fetchCurrentAmount = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch(`/api/admin/monthly-contribution?cooperativeId=${cooperativeId}`)
      if (!response.ok) {
        throw new Error("Failed to fetch monthly contribution")
      }
      const data = await response.json()
      // Only set currentAmount if it's greater than 0
      setCurrentAmount(Number(data.value) > 0 ? data.value : null)
    } catch (error) {
      setError("Could not fetch current amount")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    if (!newAmount || isNaN(Number.parseFloat(newAmount)) || Number.parseFloat(newAmount) <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid amount greater than 0",
        variant: "destructive",
      })
      return
    }

    try {
      setIsLoading(true)
      const response = await fetch(`/api/admin/monthly-contribution?cooperativeId=${cooperativeId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: Number.parseFloat(newAmount) }),
      })

      if (!response.ok) throw new Error("Failed to save")

      setCurrentAmount(newAmount)
      setEditMode(false)
      setNewAmount("")
      toast({
        title: "Success",
        description: `Monthly contribution updated to ZMW ${newAmount}`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save changes",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/admin/monthly-contribution?cooperativeId=${cooperativeId}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to delete")

      setCurrentAmount(null)
      setEditMode(false)
      toast({
        title: "Success",
        description: "Monthly contribution requirement removed",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!currentAmount || Number(currentAmount) === 0) {
    if (!editMode) {
      return (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <Alert>
                <AlertDescription className="flex items-center">
                  <DollarSign className="h-4 w-4 mr-2" />
                  No monthly contribution requirement set. Members can contribute any amount.
                </AlertDescription>
              </Alert>
              <Button onClick={() => setEditMode(true)} className="w-full">
                <PlusCircle className="mr-2 h-4 w-4" />
                Set Monthly Contribution
              </Button>
            </div>
          </CardContent>
        </Card>
      )
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        {editMode ? (
          <div className="space-y-4">
            <Label htmlFor="amount">New Monthly Contribution Amount</Label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground "> ZMW</span>
                <Input
                 
                  id="amount"
                  type="number"
                  placeholder="Enter amount"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  className="pl-20"
                  disabled={isLoading}
                />
              </div>
              <Button size="icon" variant="outline" onClick={handleSave} disabled={isLoading || !newAmount}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
              </Button>
              <Button
                size="icon"
                variant="outline"
                onClick={() => {
                  setEditMode(false)
                  setNewAmount("")
                }}
                disabled={isLoading}
              >
                <XCircle className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-lg border p-6 bg-muted">
            <div className="space-y-1">
              <div className="text-sm font-medium text-muted-foreground">Required Monthly Contribution</div>
              <div className="text-3xl font-bold">
                ZMW {currentAmount ? Number.parseFloat(currentAmount).toLocaleString() : '0'}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setNewAmount(currentAmount || "")
                  setEditMode(true)
                }}
              >
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button variant="outline" size="sm" onClick={handleDelete} disabled={isLoading}>
                <Trash2 className="h-4 w-4 mr-2 text-destructive" />
                Remove
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

