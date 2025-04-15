"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  ReferenceLine,
} from "recharts"
import { ArrowRight, Calculator, Download, HelpCircle, Save, Share2, TrendingUp } from "lucide-react"
import { toast } from "sonner"
import { motion } from "framer-motion"
import { Tooltip as UITooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

// Sample forecast data
const forecastData = [
  { month: "Jul", actual: 0, forecast: 31000, min: 28000, max: 34000 },
  { month: "Aug", actual: 0, forecast: 32500, min: 29000, max: 36000 },
  { month: "Sep", actual: 0, forecast: 34000, min: 30000, max: 38000 },
  { month: "Oct", actual: 0, forecast: 35500, min: 31000, max: 40000 },
  { month: "Nov", actual: 0, forecast: 37000, min: 32000, max: 42000 },
  { month: "Dec", actual: 0, forecast: 38500, min: 33000, max: 44000 },
]

// Historical data for comparison
const historicalData = [
  { month: "Jan", value: 21200 },
  { month: "Feb", value: 23300 },
  { month: "Mar", value: 26000 },
  { month: "Apr", value: 28400 },
  { month: "May", value: 30500 },
  { month: "Jun", value: 29300 },
  { month: "Jul", value: 0 },
  { month: "Aug", value: 0 },
  { month: "Sep", value: 0 },
  { month: "Oct", value: 0 },
  { month: "Nov", value: 0 },
  { month: "Dec", value: 0 },
]

// Combined data for year view
const combinedData = [
  { month: "Jan", actual: 21200, forecast: 0, min: 0, max: 0 },
  { month: "Feb", actual: 23300, forecast: 0, min: 0, max: 0 },
  { month: "Mar", actual: 26000, forecast: 0, min: 0, max: 0 },
  { month: "Apr", actual: 28400, forecast: 0, min: 0, max: 0 },
  { month: "May", actual: 30500, forecast: 0, min: 0, max: 0 },
  { month: "Jun", actual: 29300, forecast: 0, min: 0, max: 0 },
  ...forecastData,
]

export function CommissionForecast() {
  const [forecastPeriod, setForecastPeriod] = useState("6")
  const [growthRate, setGrowthRate] = useState(5)
  const [seasonalAdjustment, setSeasonalAdjustment] = useState(2)
  const [viewMode, setViewMode] = useState("combined")
  const [forecastModel, setForecastModel] = useState("advanced")

  const handleSaveForecast = () => {
    toast.success("Forecast settings saved successfully")
  }

  const handleExportForecast = () => {
    toast.success("Forecast data exported successfully")
  }

  const handleShareForecast = () => {
    toast.success("Forecast shared with team members")
  }

  const handleRunForecast = () => {
    toast.success("Forecast recalculated with new parameters")
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Commission Forecast</h2>
          <p className="text-muted-foreground">
            Predict future commission trends based on historical data and growth patterns
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleSaveForecast}>
            <Save className="mr-2 h-4 w-4" />
            Save
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportForecast}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button variant="outline" size="sm" onClick={handleShareForecast}>
            <Share2 className="mr-2 h-4 w-4" />
            Share
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
              <div>
                <CardTitle>Commission Forecast</CardTitle>
                <CardDescription>Projected commission for the next {forecastPeriod} months</CardDescription>
              </div>
              <Tabs defaultValue={viewMode} onValueChange={setViewMode} className="w-[400px]">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="forecast">Forecast</TabsTrigger>
                  <TabsTrigger value="historical">Historical</TabsTrigger>
                  <TabsTrigger value="combined">Combined</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                {viewMode === "forecast" ? (
                  <AreaChart data={forecastData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => [`$${value.toLocaleString()}`, undefined]}
                      labelFormatter={(label) => `Month: ${label}`}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="min"
                      name="Min Forecast"
                      fill="#8884d8"
                      fillOpacity={0.2}
                      stroke="none"
                    />
                    <Area
                      type="monotone"
                      dataKey="max"
                      name="Max Forecast"
                      fill="#8884d8"
                      fillOpacity={0.2}
                      stroke="none"
                    />
                    <Line
                      type="monotone"
                      dataKey="forecast"
                      name="Forecast"
                      stroke="#8884d8"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </AreaChart>
                ) : viewMode === "historical" ? (
                  <LineChart data={historicalData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => [`$${value.toLocaleString()}`, undefined]}
                      labelFormatter={(label) => `Month: ${label}`}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="value"
                      name="Historical"
                      stroke="#82ca9d"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                ) : (
                  <AreaChart data={combinedData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) =>
                        value > 0 ? [`$${value.toLocaleString()}`, undefined] : ["N/A", undefined]
                      }
                      labelFormatter={(label) => `Month: ${label}`}
                    />
                    <Legend />
                    <ReferenceLine x="Jun" stroke="#666" strokeDasharray="3 3" label="Current" />
                    <Area
                      type="monotone"
                      dataKey="min"
                      name="Min Forecast"
                      fill="#8884d8"
                      fillOpacity={0.2}
                      stroke="none"
                    />
                    <Area
                      type="monotone"
                      dataKey="max"
                      name="Max Forecast"
                      fill="#8884d8"
                      fillOpacity={0.2}
                      stroke="none"
                    />
                    <Line
                      type="monotone"
                      dataKey="actual"
                      name="Actual"
                      stroke="#82ca9d"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="forecast"
                      name="Forecast"
                      stroke="#8884d8"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          </CardContent>
          <CardFooter className="border-t pt-4 flex justify-between">
            <div className="text-sm text-muted-foreground">
              Total Forecast (Next {forecastPeriod} Months): <span className="font-medium">$208,500.00</span>
            </div>
            <div className="text-sm text-muted-foreground">
              Average Monthly Forecast: <span className="font-medium">$34,750.00</span>
            </div>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Forecast Parameters</CardTitle>
            <CardDescription>Adjust parameters to refine the forecast</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="forecast-model">Forecast Model</Label>
                  <TooltipProvider>
                    <UITooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="h-4 w-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="w-[200px] text-xs">
                          Choose the forecasting algorithm that best fits your data patterns
                        </p>
                      </TooltipContent>
                    </UITooltip>
                  </TooltipProvider>
                </div>
                <Select value={forecastModel} onValueChange={setForecastModel}>
                  <SelectTrigger id="forecast-model">
                    <SelectValue placeholder="Select forecast model" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="simple">Simple Linear</SelectItem>
                    <SelectItem value="advanced">Advanced (ML-based)</SelectItem>
                    <SelectItem value="arima">ARIMA</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="forecast-period">Forecast Period (Months)</Label>
                  <TooltipProvider>
                    <UITooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="h-4 w-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="w-[200px] text-xs">Number of months to forecast into the future</p>
                      </TooltipContent>
                    </UITooltip>
                  </TooltipProvider>
                </div>
                <Select value={forecastPeriod} onValueChange={setForecastPeriod}>
                  <SelectTrigger id="forecast-period">
                    <SelectValue placeholder="Select forecast period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3 Months</SelectItem>
                    <SelectItem value="6">6 Months</SelectItem>
                    <SelectItem value="12">12 Months</SelectItem>
                    <SelectItem value="24">24 Months</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="growth-rate">Growth Rate (%)</Label>
                  <span className="text-sm">{growthRate}%</span>
                </div>
                <Slider
                  id="growth-rate"
                  min={-10}
                  max={20}
                  step={0.5}
                  value={[growthRate]}
                  onValueChange={(value) => setGrowthRate(value[0])}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="seasonal-adjustment">Seasonal Adjustment (%)</Label>
                  <span className="text-sm">{seasonalAdjustment}%</span>
                </div>
                <Slider
                  id="seasonal-adjustment"
                  min={0}
                  max={10}
                  step={0.5}
                  value={[seasonalAdjustment]}
                  onValueChange={(value) => setSeasonalAdjustment(value[0])}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confidence-interval">Confidence Interval (%)</Label>
                <Select defaultValue="95">
                  <SelectTrigger id="confidence-interval">
                    <SelectValue placeholder="Select confidence interval" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="80">80%</SelectItem>
                    <SelectItem value="90">90%</SelectItem>
                    <SelectItem value="95">95%</SelectItem>
                    <SelectItem value="99">99%</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="historical-data">Historical Data Range</Label>
                <Select defaultValue="6">
                  <SelectTrigger id="historical-data">
                    <SelectValue placeholder="Select historical data range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">Last 3 Months</SelectItem>
                    <SelectItem value="6">Last 6 Months</SelectItem>
                    <SelectItem value="12">Last 12 Months</SelectItem>
                    <SelectItem value="24">Last 24 Months</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
          <CardFooter className="border-t pt-4 flex justify-center">
            <Button onClick={handleRunForecast}>
              <Calculator className="mr-2 h-4 w-4" />
              Run Forecast
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Forecast Insights</CardTitle>
            <CardDescription>Key insights from the forecast analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-5 w-5 text-emerald-500" />
                  <h3 className="font-medium">Growth Trend</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Commission is projected to grow by <span className="font-medium">24.2%</span> over the next{" "}
                  {forecastPeriod} months, with the highest growth expected in Q4.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2 mb-2">
                  <ArrowRight className="h-5 w-5 text-blue-500" />
                  <h3 className="font-medium">Seasonal Patterns</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Seasonal adjustments indicate a <span className="font-medium">8.5%</span> increase in commission
                  during November and December due to holiday season transactions.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2 mb-2">
                  <Calculator className="h-5 w-5 text-purple-500" />
                  <h3 className="font-medium">Partner Contribution</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Gateway partners are expected to contribute <span className="font-medium">62%</span> of total
                  commission, with DigiPay accounting for the remaining <span className="font-medium">38%</span>.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Forecast Scenarios</CardTitle>
            <CardDescription>Compare different forecast scenarios</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800">
                  <h3 className="text-sm font-medium text-emerald-700 dark:text-emerald-300 mb-1">Optimistic</h3>
                  <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">$229,350</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">+10% growth</p>
                </div>

                <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
                  <h3 className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-1">Base Case</h3>
                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">$208,500</p>
                  <p className="text-xs text-blue-600 dark:text-blue-400">+5% growth</p>
                </div>

                <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800">
                  <h3 className="text-sm font-medium text-amber-700 dark:text-amber-300 mb-1">Conservative</h3>
                  <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">$187,650</p>
                  <p className="text-xs text-amber-600 dark:text-amber-400">+0% growth</p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-muted/50">
                <h3 className="font-medium mb-2">Scenario Comparison</h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>Optimistic vs Base</span>
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">+$20,850</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: "10%" }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>Base vs Conservative</span>
                      <span className="font-medium text-amber-600 dark:text-amber-400">+$20,850</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: "10%" }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>Optimistic vs Conservative</span>
                      <span className="font-medium text-blue-600 dark:text-blue-400">+$41,700</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: "20%" }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="border-t pt-4 flex justify-center">
            <Button variant="outline">Compare More Scenarios</Button>
          </CardFooter>
        </Card>
      </div>
    </motion.div>
  )
}

