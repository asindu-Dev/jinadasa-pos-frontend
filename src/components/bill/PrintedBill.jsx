import { createPortal } from 'react-dom'
import { Bill } from './Bill'

/** The copy of a bill that goes to the printer. Render it, then call printBill(). */
export const PrintedBill = (props) =>
  createPortal(
    <div className="print-area" aria-hidden="true">
      <Bill {...props} />
    </div>,
    document.body,
  )
