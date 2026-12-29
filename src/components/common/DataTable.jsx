import { Card } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'

/**
 * columns: [{ header, cell: (row) => node, numeric?, className? }]
 * footer: one cell per column, for totals.
 */
export function DataTable({ columns, rows, rowKey = (r) => r.id, rowClassName, footer, empty }) {
  if (rows.length === 0 && empty) return <Card className="py-0">{empty}</Card>
  const align = (c) => cn('px-4', c.numeric && 'text-right tabular-nums', c.className)
  return (
    <Card className="overflow-hidden py-0">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/60 hover:bg-muted/60">
            {columns.map((c, i) => (
              <TableHead key={i} className={cn('h-11', align(c))}>
                {c.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={rowKey(row)} className={cn('h-13', rowClassName?.(row))}>
              {columns.map((c, i) => (
                <TableCell key={i} className={align(c)}>
                  {c.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
          {footer && (
            <TableRow className="h-13 border-t-2 bg-muted/40 font-semibold hover:bg-muted/40">
              {footer.map((cell, i) => (
                <TableCell key={i} className={align(columns[i])}>
                  {cell}
                </TableCell>
              ))}
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  )
}
