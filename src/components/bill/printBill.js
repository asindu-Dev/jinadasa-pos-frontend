/** Prints the rendered PrintedBill, with the page cut to the length of the bill. */
export function printBill() {
  const bill = document.querySelector('.print-area')
  if (!bill) return
  const height = Math.ceil((bill.offsetHeight * 25.4) / 96) + 2
  const style = document.createElement('style')
  style.textContent = `@page { size: 80mm ${Math.max(height, 81)}mm; margin: 0; }`
  document.head.append(style)
  window.print()
  style.remove()
}
