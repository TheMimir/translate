import { useMemo } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef
} from '@tanstack/react-table'
import { useTranslationStore } from '../stores/translationStore'

export function TranslationGrid(): React.JSX.Element {
  const workbook = useTranslationStore((s) => s.workbook)

  const columns = useMemo<ColumnDef<Record<string, string>>[]>(() => {
    if (!workbook) return []
    return workbook.columns.map((col) => ({
      accessorKey: col,
      header: col,
      cell: (info) => info.getValue() || ''
    }))
  }, [workbook])

  const data = useMemo(() => workbook?.rows ?? [], [workbook])

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel()
  })

  if (!workbook) {
    return <div className="grid-empty">파일을 열어주세요</div>
  }

  return (
    <div className="grid-container">
      <table className="translation-grid">
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((header) => (
                <th key={header.id}>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={cell.getValue() ? '' : 'cell-empty'}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
