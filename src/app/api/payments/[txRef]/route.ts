import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getPaymentEnvironment } from '@/lib/catalog';
import { queryAll, queryOne } from '@/lib/db';
import { finalizeDemoTransaction } from '@/lib/order-fulfillment';
import type { DemoTransactionRow, OrderItemRow, OrderRow } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: { txRef: string } }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
    }

    const paymentEnvironment = await getPaymentEnvironment();
    if (paymentEnvironment !== 'PREVIEW') {
      return NextResponse.json(
        { error: 'Preview confirmation is only available in Preview Mode.' },
        { status: 403 }
      );
    }

    let tx = await queryOne<DemoTransactionRow>(
      'SELECT * FROM demo_transactions WHERE tx_ref = ?',
      [params.txRef]
    );
    if (!tx) {
      return NextResponse.json({ error: 'Transaction not found.' }, { status: 404 });
    }
    if (tx.user_id !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
    }

    const startedMs = new Date(tx.started_at).getTime();
    const elapsedSec = Math.floor((Date.now() - startedMs) / 1000);
    const remainingSeconds = Math.max(0, 60 - elapsedSec);

    if (tx.status === 'PROCESSING' && remainingSeconds === 0) {
      const finalized = await finalizeDemoTransaction(tx.tx_ref);
      if (finalized) tx = finalized;
    }

    const order = await queryOne<OrderRow>('SELECT * FROM orders WHERE id = ?', [tx.order_id]);
    const items = await queryAll<OrderItemRow>('SELECT * FROM order_items WHERE order_id = ?', [
      tx.order_id,
    ]);
    const invoice = await queryOne<{ id: number; invoice_number: string }>(
      'SELECT id, invoice_number FROM invoices WHERE order_id = ?',
      [tx.order_id]
    );

    return NextResponse.json({
      transaction: tx,
      order,
      items,
      invoice,
      remainingSeconds: tx.status === 'SUCCESS' ? 0 : remainingSeconds,
    });
  } catch (err) {
    console.error('Payment status error:', err);
    return NextResponse.json({ error: 'Unable to check payment status.' }, { status: 500 });
  }
}
