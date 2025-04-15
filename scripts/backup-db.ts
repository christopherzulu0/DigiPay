import { format } from 'date-fns'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'
import { PrismaClient } from '@prisma/client'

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
  fs.mkdirSync(backupsDir, { recursive: true })
}

async function backupDatabase() {
  const prisma = new PrismaClient()
  
  try {
    // Create timestamp for backup file
    const timestamp = format(new Date(), 'yyyy-MM-dd_HH-mm-ss')
    const backupFileName = `backup_${timestamp}.sql`
    const backupPath = path.join(backupsDir, backupFileName)

    console.log('Starting database backup...')
    console.log(`Backup will be saved to: ${backupPath}`)

    // Get all tables and their data
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
    `

    let backupContent = ''

    // For each table, get its structure and data
    for (const table of tables as { table_name: string }[]) {
      const tableName = table.table_name
      
      // Get table structure
      const structure = await prisma.$queryRaw`
        SELECT column_name, data_type, character_maximum_length, is_nullable
        FROM information_schema.columns
        WHERE table_schema = 'public'
        AND table_name = ${tableName}
      `

      // Create table structure
      backupContent += `\n-- Table structure for ${tableName}\n`
      backupContent += `DROP TABLE IF EXISTS "${tableName}" CASCADE;\n`
      backupContent += `CREATE TABLE "${tableName}" (\n`

      const columns = []
      for (const col of structure as any[]) {
        let columnDef = `  "${col.column_name}" ${col.data_type}`
        if (col.character_maximum_length) {
          columnDef += `(${col.character_maximum_length})`
        }
        if (col.is_nullable === 'NO') {
          columnDef += ' NOT NULL'
        }
        columns.push(columnDef)
      }
      backupContent += columns.join(',\n') + '\n);\n\n'

      // Get table data
      const data = await prisma.$queryRawUnsafe(`SELECT * FROM "${tableName}"`)
      
      if ((data as any[]).length > 0) {
        backupContent += `-- Data for ${tableName}\n`
        for (const row of data as any[]) {
          const values = Object.values(row).map(v => {
            if (v === null) return 'NULL'
            if (typeof v === 'string') return `'${v.replace(/'/g, "''")}'`
            return v
          })
          backupContent += `INSERT INTO "${tableName}" VALUES (${values.join(', ')});\n`
        }
        backupContent += '\n'
      }
    }

    // Write backup to file
    fs.writeFileSync(backupPath, backupContent)
    console.log('Backup completed successfully!')

    // List all backups
    const backups = fs.readdirSync(backupsDir)
    console.log('\nAvailable backups:')
    backups.forEach(backup => {
      const stats = fs.statSync(path.join(backupsDir, backup))
      console.log(`${backup} - ${format(stats.mtime, 'yyyy-MM-dd HH:mm:ss')}`)
    })

    // Calculate backup size
    const stats = fs.statSync(backupPath)
    const sizeInMB = (stats.size / (1024 * 1024)).toFixed(2)
    console.log(`\nBackup size: ${sizeInMB} MB`)

  } catch (error) {
    console.error('Error during backup:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

// Run the backup
backupDatabase() 