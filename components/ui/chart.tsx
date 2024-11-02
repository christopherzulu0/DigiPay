import * as React from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, TooltipProps } from "recharts"

export interface ChartConfig {
  [key: string]: {
    label: string
    color?: string
    theme?: string
  }
}

interface ChartContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  config?: ChartConfig
}

const ChartContainer = React.forwardRef<HTMLDivElement, ChartContainerProps>(
  ({ children, config, className, ...props }, ref) => {
    return (
      <div ref={ref} className={className} {...props}>
        {config && <ChartStyle id={`chart-${Math.random().toString(36).substr(2, 9)}`} config={config} />}
        {children}
      </div>
    )
  }
)
ChartContainer.displayName = "ChartContainer"

const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
  const colorConfig = Object.entries(config || {}).filter(
    ([_, config]) => config.theme || config.color
  )

  return (
    <style>
      {colorConfig.map(([key, config]) => {
        const color = config.theme ? `var(--${config.theme})` : config.color
        return `
          #${id} .color-${key} {
            fill: ${color};
            color: ${color};
          }
        `
      })}
    </style>
  )
}

const ChartTooltip = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>
}

const ChartTooltipContent = ({
  active,
  payload,
  label,
  config,
  hideLabel,
}: TooltipProps<any, any> & { config?: ChartConfig; hideLabel?: boolean }) => {
  if (!active || !payload || !payload.length || !config) return null

  return (
    <div className="rounded-lg border bg-background p-2 shadow-sm">
      {!hideLabel && <div className="mb-2 font-medium">{label}</div>}
      <div className="flex flex-col gap-1">
        {payload.map((item, index) => {
          const key = item.dataKey as string
          const itemConfig = config[key]
          if (!itemConfig) return null
          return (
            <div key={index} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <div
                  className={`h-2 w-2 rounded-full ${itemConfig.theme ? `bg-${itemConfig.theme}` : ''}`}
                  style={itemConfig.color ? { backgroundColor: itemConfig.color } : undefined}
                />
                <span className="text-sm font-medium tabular-nums">
                  {itemConfig.label}
                </span>
              </div>
              <span className="text-sm tabular-nums">{item.value}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export { ChartContainer, ChartTooltip, ChartTooltipContent }