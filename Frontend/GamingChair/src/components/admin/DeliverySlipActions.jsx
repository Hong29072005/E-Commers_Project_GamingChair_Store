import { useState } from 'react'
import { money } from '../../api/api'
import Button from '../ui/Button'

function getSlipData(o) {
    const customerName =
        o.shipping_address?.full_name ||
        (o.customer ? `${o.customer.first_name ?? ''} ${o.customer.last_name ?? ''}`.trim() : '') ||
        '—'

    const phone = o.shipping_address?.phone || o.customer?.phone || '—'
    const address = [
        o.shipping_address?.address_line1,
        o.shipping_address?.address_line2,
        o.shipping_address?.city,
    ]
        .filter(Boolean)
        .join(', ') || '—'

    const items = Array.isArray(o.items) ? o.items : []
    const formattedDate = o.created_at ? new Date(o.created_at).toLocaleDateString() : '—'
    const paymentMethod = o.payment_method ? String(o.payment_method).replaceAll('_', ' ') : '—'
    const totalText = money(o.total_amount)

    return {
        orderNumber: o.order_number ?? o.id ?? '—',
        date: formattedDate,
        customerName,
        phone,
        address,
        items,
        paymentStatus: o.payment_status || '—',
        paymentMethod,
        status: o.status || '—',
        trackingNumber: o.tracking_number || '',
        notes: o.notes || '',
        totalText,
    }
}

export function formatDeliverySlipText(o) {
    const d = getSlipData(o)
    const itemLines = d.items.map(
        (i) => `- ${i.product_name}${i.variant_color ? ` (${i.variant_color})` : ''} × ${i.quantity} (${money(i.line_total)})`
    )

    return [
        '=== ERGO LAB — DELIVERY & RECEIPT ===',
        `Order: ${d.orderNumber}`,
        `Date: ${d.date}`,
        `Customer: ${d.customerName}`,
        `Phone: ${d.phone}`,
        `Address: ${d.address}`,
        `Payment: ${d.paymentStatus} (${d.paymentMethod})`,
        `Status: ${d.status}`,
        d.trackingNumber ? `Tracking: ${d.trackingNumber}` : null,
        d.notes ? `Note: ${d.notes}` : null,
        d.items.length ? 'Items:' : null,
        ...itemLines,
        `Total: ${d.totalText}`,
    ]
        .filter(Boolean)
        .join('\n')
}

function buildReceiptHtml(o, autoPrint = false) {
    const d = getSlipData(o)
    const itemRowsHtml = d.items
        .map(
            (i) => `
        <tr>
          <td style="padding:6px 0;border-bottom:1px solid #eee;">
            ${i.product_name}${i.variant_color ? ` <span style="color:#666;">(${i.variant_color})</span>` : ''}
            <div style="font-size:11px;color:#666;">Qty: ${i.quantity}</div>
          </td>
          <td style="padding:6px 0;border-bottom:1px solid #eee;text-align:right;white-space:nowrap;">
            ${money(i.line_total)}
          </td>
        </tr>
      `
        )
        .join('')

    return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Receipt - ${d.orderNumber}</title>
    <style>
      body { font-family: Arial, sans-serif; color: #111; max-width: 400px; margin: 0 auto; padding: 20px; }
      .top { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px dashed #888; padding-bottom: 10px; margin-bottom: 12px; }
      h2 { margin: 0; font-size: 18px; }
      .meta { font-size: 12px; line-height: 1.5; margin-bottom: 12px; }
      .meta div { margin-bottom: 4px; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 12px; }
      .total { display: flex; justify-content: space-between; font-size: 15px; font-weight: bold; border-top: 1px dashed #888; padding-top: 10px; }
      .foot { margin-top: 18px; text-align: center; font-size: 11px; color: #666; }
      @media print { body { padding: 0; } }
    </style>
  </head>
  <body>
    <div class="top">
      <h2>ERGO LAB</h2>
      <span style="font-size:11px;color:#555;">DELIVERY RECEIPT</span>
    </div>
    <div class="meta">
      <div><b>Order:</b> ${d.orderNumber} (${d.date})</div>
      <div><b>Customer:</b> ${d.customerName}</div>
      <div><b>Phone:</b> ${d.phone}</div>
      <div><b>Ship to:</b> ${d.address}</div>
      <div><b>Payment:</b> ${d.paymentStatus} (${d.paymentMethod}) • <b>Status:</b> ${d.status}</div>
      ${d.trackingNumber ? `<div><b>Tracking:</b> ${d.trackingNumber}</div>` : ''}
      ${d.notes ? `<div><b>Note:</b> ${d.notes}</div>` : ''}
    </div>
    <table>
      <tbody>${itemRowsHtml}</tbody>
    </table>
    <div class="total">
      <span>Total</span>
      <span>${d.totalText}</span>
    </div>
    <div class="foot">Thank you for your order!</div>
    ${autoPrint
            ? `<script>window.onload = function () { window.focus(); window.print(); };</script>`
            : ''
        }
  </body>
</html>`
}

async function copySafe(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text)
        return
    }
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.left = '-9999px'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
}

export function DeliverySlipActions({ order }) {
    const [copied, setCopied] = useState(false)

    const handleCopy = async () => {
        await copySafe(formatDeliverySlipText(order))
        setCopied(true)
        setTimeout(() => setCopied(false), 1800)
    }

    const handlePrint = () => {
        const html = buildReceiptHtml(order, true)
        const win = window.open('', '_blank', 'width=460,height=660')
        if (!win) {
            window.print()
            return
        }
        win.document.write(html)
        win.document.close()
    }

    const handleDownload = () => {
        const d = getSlipData(order)
        const safeName = String(d.orderNumber).replace(/[^a-zA-Z0-9_-]/g, '_')
        const blob = new Blob([buildReceiptHtml(order, false)], { type: 'text/html;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `Receipt-${safeName}.html`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    return (
        <div className="flex flex-wrap items-center gap-1">
            {/* <Button small onClick={handleCopy}>{copied ? 'Copied!' : 'Copy'}</Button> */}
            <Button small onClick={handlePrint}>Print</Button>
            <Button small onClick={handleDownload}>Download</Button>
        </div>
    )
}