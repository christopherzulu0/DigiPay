"use client"

import { useState } from "react"

export default function SetMonthlyLimit() {
  const [limit, setLimit] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Implement API call to update monthly limit
    console.log("Setting monthly limit to:", limit)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Set Monthly Contribution Limit</h1>
      <form onSubmit={handleSubmit} className="max-w-md">
        <div className="mb-4">
          <label htmlFor="limit" className="block mb-2">
            Monthly Limit ($)
          </label>
          <input
            type="number"
            id="limit"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
          Set Limit
        </button>
      </form>
    </div>
  )
}

