import ExcelJS from 'exceljs'
import type { WorkbookData } from '@shared/types'

export async function readWorkbook(filePath: string): Promise<WorkbookData> {
  const wb = new ExcelJS.Workbook()
  await wb.xlsx.readFile(filePath)
  const sheet = wb.worksheets[0]
  if (!sheet) throw new Error('No worksheets found')

  const columns: string[] = []
  const headerRow = sheet.getRow(1)
  headerRow.eachCell((cell, colNumber) => {
    columns[colNumber - 1] = String(cell.value ?? '')
  })

  const rows: Record<string, string>[] = []
  for (let r = 2; r <= sheet.rowCount; r++) {
    const row = sheet.getRow(r)
    const record: Record<string, string> = {}
    columns.forEach((col, idx) => {
      const cell = row.getCell(idx + 1)
      record[col] = String(cell.value ?? '')
    })
    rows.push(record)
  }

  return { columns, rows }
}

export async function writeWorkbook(filePath: string, data: WorkbookData): Promise<void> {
  const wb = new ExcelJS.Workbook()
  const sheet = wb.addWorksheet('Sheet1')

  sheet.addRow(data.columns)
  for (const row of data.rows) {
    sheet.addRow(data.columns.map((col) => row[col] ?? ''))
  }

  await wb.xlsx.writeFile(filePath)
}
