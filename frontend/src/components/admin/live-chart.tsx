'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface DataPoint {
  timestamp: string
  value: number
}

interface LiveChartProps {
  title: string
  data: DataPoint[]
  color?: string
  maxPoints?: number
}

export default function LiveChart({ 
  title, 
  data, 
  color = '#3B82F6', 
  maxPoints = 20 
}: LiveChartProps) {
  const [chartData, setChartData] = useState<DataPoint[]>(data)

  useEffect(() => {
    setChartData(data.slice(-maxPoints))
  }, [data, maxPoints])

  const maxValue = Math.max(...chartData.map(d => d.value))
  const minValue = Math.min(...chartData.map(d => d.value))
  const range = maxValue - minValue || 1

  const getPath = () => {
    if (chartData.length < 2) return ''
    
    const width = 300
    const height = 100
    const stepX = width / (chartData.length - 1)
    
    return chartData.map((point, index) => {
      const x = index * stepX
      const y = height - ((point.value - minValue) / range) * height
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`
    }).join(' ')
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h4 className="text-sm font-medium text-gray-900 mb-4">{title}</h4>
      
      <div className="relative">
        <svg width="300" height="100" className="overflow-visible">
          <defs>
            <linearGradient id={`gradient-${title}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={color} stopOpacity="0.3" />
              <stop offset="100%" stopColor={color} stopOpacity="0.1" />
            </linearGradient>
          </defs>
          
          {/* Grid lines */}
          <g className="opacity-20">
            {[0, 25, 50, 75, 100].map(y => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="300"
                y2={y}
                stroke="#9CA3AF"
                strokeWidth="1"
              />
            ))}
          </g>
          
          {/* Area under curve */}
          {chartData.length > 1 && (
            <motion.path
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              d={`${getPath()} L 300 100 L 0 100 Z`}
              fill={`url(#gradient-${title})`}
            />
          )}
          
          {/* Line */}
          {chartData.length > 1 && (
            <motion.path
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, ease: "easeInOut" }}
              d={getPath()}
              stroke={color}
              strokeWidth="2"
              fill="none"
            />
          )}
          
          {/* Data points */}
          {chartData.map((point, index) => {
            const x = (index / (chartData.length - 1)) * 300
            const y = 100 - ((point.value - minValue) / range) * 100
            
            return (
              <motion.circle
                key={`${point.timestamp}-${index}`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 }}
                cx={x}
                cy={y}
                r="3"
                fill={color}
                className="hover:r-4 transition-all cursor-pointer"
              >
                <title>{`${point.value} at ${new Date(point.timestamp).toLocaleTimeString()}`}</title>
              </motion.circle>
            )
          })}
        </svg>
        
        {/* Value labels */}
        <div className="flex justify-between text-xs text-gray-500 mt-2">
          <span>{minValue.toFixed(1)}</span>
          <span className="font-medium text-gray-900">
            {chartData[chartData.length - 1]?.value.toFixed(1) || '0'}
          </span>
          <span>{maxValue.toFixed(1)}</span>
        </div>
      </div>
      
      {/* Latest value */}
      <div className="mt-3 text-center">
        <span className="text-2xl font-bold" style={{ color }}>
          {chartData[chartData.length - 1]?.value.toFixed(1) || '0'}
        </span>
        <p className="text-xs text-gray-500 mt-1">Current Value</p>
      </div>
    </div>
  )
}
