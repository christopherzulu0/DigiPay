import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'
import { PrismaClient } from '@prisma/client'
import readline from 'readline'

// Load environment variables from .env file
dotenv.config()

// Get database URL from environment variables
const DATABASE_URL = process.env.DATABASE_URL
if (!DATABASE_URL) {
  console.error('DATABASE_URL environment variable is not set')
  console.error('Please make sure your .env file exists and contains DATABASE_URL')
  process.exit(1)
}

// Create backups directory if it doesn't exist
const backupsDir = path.join(process.cwd(), 'backups')
if (!fs.existsSync(backupsDir)) {
  console.error('Backups directory does not exist')
  process.exit(1)
}

// Improved date parsing function
function parseDateString(dateStr: string): string {
  try {
    // Handle JavaScript date strings like "Mon Apr 14 2025 01:00:13 GMT+0200 (South Africa Standard Time)"
    const jsDateRegex = /(\w{3})\s+(\w{3})\s+(\d{1,2})\s+(\d{4})\s+(\d{2}):(\d{2}):(\d{2})\s+GMT([+-]\d{4})/
    const match = dateStr.match(jsDateRegex)
    
    if (match) {
      const [, dayOfWeek, month, day, year, hours, minutes, seconds, timezone] = match
      
      // Map month abbreviations to numbers
      const monthMap: Record<string, string> = {
        'Jan': '01', 'Feb': '02', 'Mar': '03', 'Apr': '04', 'May': '05', 'Jun': '06',
        'Jul': '07', 'Aug': '08', 'Sep': '09', 'Oct': '10', 'Nov': '11', 'Dec': '12'
      }
      
      // Format as ISO string that PostgreSQL can understand
      const formattedDate = `${year}-${monthMap[month]}-${day.padStart(2, '0')}T${hours}:${minutes}:${seconds}${timezone.substring(0, 3)}:${timezone.substring(3)}`
      return formattedDate
    }
    
    // If it's already an ISO date string, return it
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(dateStr)) {
      return dateStr
    }
    
    // Try to parse as a JavaScript Date and convert to ISO
    const date = new Date(dateStr)
    if (!isNaN(date.getTime())) {
      return date.toISOString()
    }
  } catch (e) {
    console.error(`Failed to parse date: ${dateStr}`, e)
  }
  
  // Return the original string if we couldn't parse it
  return dateStr
}

function formatValue(value: any): string {
  if (value === null || value === undefined || value === 'NULL') return 'NULL'
  
  if (typeof value === 'string') {
    // Remove quotes if they're already there
    let cleanValue = value
    if (cleanValue.startsWith("'") && cleanValue.endsWith("'")) {
      cleanValue = cleanValue.substring(1, cleanValue.length - 1)
    }
    
    // Check if it looks like a date string
    if (/\w{3}\s+\w{3}\s+\d{1,2}\s+\d{4}\s+\d{2}:\d{2}:\d{2}\s+GMT/.test(cleanValue)) {
      const isoDate = parseDateString(cleanValue)
      return `'${isoDate}'`
    }
    
    // Escape single quotes for SQL
    return `'${cleanValue.replace(/'/g, "''")}'`
  }
  
  if (typeof value === 'number') return value.toString()
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  
  if (value instanceof Date) {
    return `'${value.toISOString()}'`
  }
  
  if (typeof value === 'object') {
    try {
      return `'${JSON.stringify(value).replace(/'/g, "''")}'`
    } catch (e) {
      return 'NULL'
    }
  }
  
  return 'NULL'
}

// Fix SQL statements with problematic types
function fixSqlStatement(sql: string): string {
  // Fix USER-DEFINED type
  sql = sql.replace(/USER-DEFINED/g, 'text');
  
  // Fix ARRAY type (replace with text[] which is more compatible)
  sql = sql.replace(/ARRAY/g, 'text[]');
  
  // Fix timestamp format in INSERT statements
  const dateRegex = /(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}\s+\d{4}\s+\d{2}:\d{2}:\d{2}\s+GMT[+-]\d{4}/g;
  
  return sql.replace(dateRegex, (match) => {
    const isoDate = parseDateString(match);
    return isoDate;
  });
}

async function restoreDatabase() {
  const prisma = new PrismaClient()
  
  try {
    // List available backups
    const backups = fs.readdirSync(backupsDir)
      .filter(file => file.endsWith('.sql'))
    
    if (backups.length === 0) {
      console.error('No SQL backup files found in the backups directory')
      process.exit(1)
    }

    console.log('Available backups:')
    backups.forEach((backup, index) => {
      console.log(`${index + 1}. ${backup}`)
    })

    // Prompt user to select a backup
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    })

    const backupIndex = await new Promise<number>((resolve) => {
      rl.question('Enter the number of the backup to restore: ', (answer: string) => {
        const index = parseInt(answer) - 1
        rl.close()
        resolve(index)
      })
    })

    if (isNaN(backupIndex) || backupIndex < 0 || backupIndex >= backups.length) {
      console.error('Invalid backup selection')
      process.exit(1)
    }

    const selectedBackup = backups[backupIndex]
    const backupPath = path.join(backupsDir, selectedBackup)

    console.log(`\nRestoring from backup: ${selectedBackup}`)
    console.log('This will overwrite your current database. Are you sure? (yes/no)')

    const confirmRl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    })

    const confirm = await new Promise<string>((resolve) => {
      confirmRl.question('', (answer: string) => {
        confirmRl.close()
        resolve(answer.toLowerCase())
      })
    })

    if (confirm !== 'yes') {
      console.log('Restore cancelled')
      process.exit(0)
    }

    console.log('Starting database restore...')

    // Read the backup file
    let backupContent = fs.readFileSync(backupPath, 'utf8')
    
    // Split the backup into individual SQL statements
    const statements = backupContent
      .split(';')
      .map(statement => statement.trim())
      .filter(statement => statement.length > 0)

    // Execute each statement
    for (const statement of statements) {
      try {
        // Skip problematic migrations
        if (statement.includes('_prisma_migrations')) {
          console.log('Skipping _prisma_migrations statement')
          continue
        }
        
        // Fix the SQL statement
        const fixedStatement = fixSqlStatement(statement)
        
        // For CREATE TABLE statements
        if (fixedStatement.toUpperCase().startsWith('CREATE TABLE')) {
          // Extract table name and columns
          const tableMatch = fixedStatement.match(/CREATE TABLE\s+"?([^"\s(]+)"?\s*$$([\s\S]+)$$/i)
          if (!tableMatch) {
            console.error('Could not parse CREATE TABLE statement:', fixedStatement)
            continue
          }
          
          const tableName = tableMatch[1]
          let columnsText = tableMatch[2]
          
          // Fix column definitions
          columnsText = columnsText
            .replace(/USER-DEFINED/g, 'text')
            .replace(/ARRAY/g, 'text[]')
          
          const newCreateStatement = `CREATE TABLE "${tableName}" (${columnsText})`
          await prisma.$executeRawUnsafe(newCreateStatement)
          continue
        }
        
        // For INSERT statements
        if (fixedStatement.toUpperCase().startsWith('INSERT INTO')) {
          // Extract table name
          const tableMatch = fixedStatement.match(/INSERT INTO\s+"?([^"\s]+)"?\s*/i)
          if (!tableMatch) {
            console.error('Could not extract table name from statement:', fixedStatement)
            continue
          }
          const tableName = tableMatch[1]
          
          // Check if table exists
          try {
            const tableExists = await prisma.$queryRaw<any[]>`
              SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name = ${tableName}
              );
            `
            
            if (!tableExists[0].exists) {
              console.log(`Table "${tableName}" does not exist, skipping insert`)
              continue
            }
            
            // Get column names from the table
            const columns = await prisma.$queryRaw<{ column_name: string, data_type: string }[]>`
              SELECT column_name, data_type
              FROM information_schema.columns 
              WHERE table_schema = 'public' 
              AND table_name = ${tableName}
              ORDER BY ordinal_position
            `
            
            // Extract values from the statement
            const valuesMatch = fixedStatement.match(/VALUES\s*$$([\s\S]+)$$/i)
            if (!valuesMatch) {
              console.error('Could not extract values from statement:', fixedStatement)
              continue
            }
            
            const valuesStr = valuesMatch[1]
            
            // Parse values properly, handling quoted strings and nested parentheses
            const values: string[] = []
            let currentValue = ''
            let inQuotes = false
            let parenCount = 0
            
            for (let i = 0; i < valuesStr.length; i++) {
              const char = valuesStr[i]
              
              if (char === "'" && (i === 0 || valuesStr[i-1] !== '\\')) {
                inQuotes = !inQuotes
              }
              
              if (!inQuotes) {
                if (char === '(') parenCount++
                if (char === ')') parenCount--
              }
              
              if (char === ',' && !inQuotes && parenCount === 0) {
                values.push(currentValue.trim())
                currentValue = ''
              } else {
                currentValue += char
              }
            }
            
            if (currentValue.trim()) {
              values.push(currentValue.trim())
            }
            
            // Format values properly based on column types
            const formattedValues = values.map((val, idx) => {
              if (idx >= columns.length) return formatValue(val)
              
              const colType = columns[idx].data_type
              
              // Handle date/timestamp columns specially
              if (colType.includes('timestamp') || colType.includes('date')) {
                // If it's a date string, parse it properly
                if (typeof val === 'string' && 
                    (val.includes('GMT') || /\d{4}-\d{2}-\d{2}/.test(val))) {
                  return `'${parseDateString(val)}'`
                }
              }
              
              return formatValue(val)
            }).join(', ')
            
            // Create new statement with explicit column names
            const columnNames = columns.map(col => `"${col.column_name}"`).join(', ')
            const newStatement = `INSERT INTO "${tableName}" (${columnNames}) VALUES (${formattedValues})`
            
            await prisma.$executeRawUnsafe(newStatement)
          } catch (error) {
            console.error(`Error processing table "${tableName}":`, error)
            continue
          }
        } else {
          // For other statements, just execute them
          await prisma.$executeRawUnsafe(fixedStatement)
        }
      } catch (error) {
        console.error(`Error executing statement: ${statement.substring(0, 100)}...`)
        console.error(error)
      }
    }

    console.log('Restore completed successfully!')
    console.log('Note: You may need to run `npx prisma migrate deploy` to ensure all migrations are applied correctly.')

  } catch (error) {
    console.error('Error during restore:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

// Run the restore
restoreDatabase()