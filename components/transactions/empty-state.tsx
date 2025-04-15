"use client"

import { Button } from "@/components/ui/button"

export function EmptyState({ title, description, icon, action, actionLabel }) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="p-3 rounded-full bg-muted mb-4">{icon}</div>
      <h3 className="text-lg font-medium mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4 text-center max-w-md">{description}</p>
      {action && <Button onClick={action}>{actionLabel || "Take Action"}</Button>}
    </div>
  )
}

