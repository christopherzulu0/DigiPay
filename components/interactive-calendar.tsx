"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import { Badge } from "@/components/ui/badge"

type Event = {
  date: Date
  type: "payment" | "meeting"
  description: string
}

const initialEvents: Event[] = [
  { date: new Date(2023, 5, 15), type: "payment", description: "Monthly contribution due" },
  { date: new Date(2023, 5, 20), type: "meeting", description: "Group meeting" },
  { date: new Date(2023, 5, 25), type: "payment", description: "Loan repayment" },
]

export function InteractiveCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [events] = useState<Event[]>(initialEvents)

  const selectedDateEvents = events.filter((event) => event.date.toDateString() === selectedDate?.toDateString())

  return (
    <Card>
      <CardHeader>
        <CardTitle>Calendar</CardTitle>
        <CardDescription>Upcoming payments and meetings</CardDescription>
      </CardHeader>
      <CardContent>
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={setSelectedDate}
          className="rounded-md border"
          components={{
            DayContent: ({ date }) => {
              const dayEvents = events.filter((event) => event.date.toDateString() === date.toDateString())
              return (
                <div className="relative h-full w-full p-2">
                  <span>{date.getDate()}</span>
                  {dayEvents.map((event, index) => (
                    <Badge
                      key={index}
                      variant={event.type === "payment" ? "default" : "secondary"}
                      className="absolute bottom-0 right-0 -mb-1 -mr-1"
                    />
                  ))}
                </div>
              )
            },
          }}
        />
        <div className="mt-4">
          <h4 className="font-medium">Events for {selectedDate?.toDateString()}</h4>
          {selectedDateEvents.length > 0 ? (
            <ul className="list-disc list-inside">
              {selectedDateEvents.map((event, index) => (
                <li key={index} className="text-sm">
                  {event.description} ({event.type})
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No events scheduled for this day.</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

