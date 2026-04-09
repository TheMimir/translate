import { useMemo, useState, useCallback } from 'react'
import { useReactTable, getCoreRowModel, flexRender, type ColumnDef } from '@tanstack/react-table'
import { Badge, Group } from '@mantine/core'
import { useTranslationStore } from '../stores/translationStore'

function EditableCell({
  value,
  rowIdx,
  colName
}: {
  value: string
  rowIdx: number
  colName: string
}): React.JSX.Element {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const updateCell = useTranslationStore((s) => s.updateCell)

  const commit = useCallback(() => {
    setEditing(false)
    if (draft !== value) {
      updateCell(rowIdx, colName, draft)
    }
  }, [draft, value, rowIdx, colName, updateCell])

  if (editing) {
    return (
      <input
        className="cell-input"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit()
          if (e.key === 'Escape') {
            setDraft(value)
            setEditing(false)
          }
        }}
        autoFocus
      />
    )
  }

  return (
    <span
      onDoubleClick={() => {
        setDraft(value)
        setEditing(true)
      }}
    >
      {value || '\u00A0'}
    </span>
  )
}

export function TranslationGrid(): React.JSX.Element {
  const workbook = useTranslationStore((s) => s.workbook)
  const sourceCol = useTranslationStore((s) => s.sourceCol)
  const targetCols = useTranslationStore((s) => s.targetCols)
  const dirtyCells = useTranslationStore((s) => s.dirtyCells)

  const columns = useMemo<ColumnDef<Record<string, string>>[]>(() => {
    if (!workbook) return []
    return workbook.columns.map((col) => ({
      accessorKey: col,
      header: () => {
        const isSource = col === sourceCol
        const isTarget = targetCols.includes(col)
        return (
          <Group gap={6}>
            <span>{col}</span>
            {isSource && (
              <Badge size="xs" color="blue">
                SRC
              </Badge>
            )}
            {isTarget && (
              <Badge size="xs" color="orange">
                TGT
              </Badge>
            )}
          </Group>
        )
      },
      cell: ({ row, getValue }) => (
        <EditableCell value={String(getValue() ?? '')} rowIdx={row.index} colName={col} />
      )
    }))
  }, [workbook, sourceCol, targetCols])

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
              {row.getVisibleCells().map((cell) => {
                const cellValue = cell.getValue()
                const key = `${row.index}:${cell.column.id}`
                const isDirty = dirtyCells.has(key)
                const cls = [!cellValue ? 'cell-empty' : '', isDirty ? 'cell-dirty' : '']
                  .filter(Boolean)
                  .join(' ')
                return (
                  <td key={cell.id} className={cls || undefined}>
                    {isDirty && <span className="dirty-marker">*</span>}
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
