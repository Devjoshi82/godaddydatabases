import jsPDF from 'jspdf';
import type { InvoiceRow, OrderItemRow } from './types';

export type EnrichedInvoice = InvoiceRow & {
  payment_method?: string;
  project_details_json?: string | null;
};

export function downloadInvoicePdf(invoice: EnrichedInvoice) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const items: OrderItemRow[] = JSON.parse(invoice.items_json || '[]');

  let project: { project_name?: string; website_url?: string } = {};
  if (invoice.project_details_json) {
    try {
      project = JSON.parse(invoice.project_details_json);
    } catch {
      project = {};
    }
  }

  // Midnight Navy Header Band
  doc.setFillColor(26, 26, 46); // #1a1a2e
  doc.rect(0, 0, 595, 86, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('WEBGRID', 48, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(226, 232, 240); // #E2E8F0
  doc.text('Digital Infrastructure & Technology Services', 48, 60);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(239, 192, 123); // #efc07b
  doc.text('INVOICE', 495, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(invoice.invoice_number, 450, 58);

  // Payment Status Strip
  doc.setFillColor(238, 241, 246); // #EEF1F6
  doc.rect(48, 102, 499, 26, 'F');
  doc.setTextColor(26, 26, 46); // #1a1a2e
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('PAYMENT STATUS: INTERNAL PREVIEW RECORD (NO FUNDS COLLECTED)', 60, 118);

  // Invoice & Project Meta
  doc.setTextColor(45, 55, 72); // #2D3748
  const issueDate = new Date(invoice.purchase_date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Invoice Details', 48, 152);
  doc.setFont('helvetica', 'normal');
  doc.text(`Invoice Number: ${invoice.invoice_number}`, 48, 168);
  doc.text(`Issue Date: ${issueDate}`, 48, 183);
  doc.text(`Transaction Reference: ${invoice.tx_ref}`, 48, 198);
  doc.text(`Payment Method: ${invoice.payment_method || 'Card payment'}`, 48, 213);

  // Customer & Project Details
  doc.setFont('helvetica', 'bold');
  doc.text('Billed To & Project', 320, 152);
  doc.setFont('helvetica', 'normal');
  doc.text(invoice.customer_name, 320, 168);
  doc.text(invoice.customer_email, 320, 183);
  if (invoice.customer_company) doc.text(invoice.customer_company, 320, 198);
  if (project.project_name) doc.text(`Project: ${project.project_name}`, 320, 213);
  if (project.website_url) doc.text(`URL: ${project.website_url}`, 320, 228);

  // Table Header
  let y = 258;
  doc.setFillColor(238, 241, 246);
  doc.rect(48, y, 499, 24, 'F');
  doc.setTextColor(26, 26, 46);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('SERVICE', 56, y + 15);
  doc.text('PACKAGE', 250, y + 15);
  doc.text('BILLING', 360, y + 15);
  doc.text('AMOUNT (INR)', 455, y + 15);

  y += 24;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(45, 55, 72);

  for (const item of items) {
    y += 24;
    doc.text(String(item.item_name).slice(0, 34), 56, y);
    doc.text(String(item.package_name), 250, y);
    doc.text(String(item.billing_frequency), 360, y);
    doc.text(`INR ${Number(item.unit_price_inr).toLocaleString('en-IN')}`, 455, y);
    doc.setDrawColor(223, 230, 239);
    doc.line(48, y + 8, 547, y + 8);
  }

  y += 30;
  doc.text(`Subtotal: INR ${invoice.subtotal_inr.toLocaleString('en-IN')}`, 380, y);
  y += 16;
  if (invoice.discount_inr > 0) {
    doc.text(`Discounts: -INR ${invoice.discount_inr.toLocaleString('en-IN')}`, 380, y);
    y += 16;
  }
  doc.text(`Taxes: INR ${invoice.tax_inr.toLocaleString('en-IN')}`, 380, y);
  y += 22;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(26, 26, 46);
  doc.text(`Grand Total: INR ${invoice.total_inr.toLocaleString('en-IN')}`, 380, y);

  // Footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'WEBGRID Digital Infrastructure · Internal Preview Record — No genuine funds were collected.',
    48,
    785
  );

  doc.save(`${invoice.invoice_number}.pdf`);
}
