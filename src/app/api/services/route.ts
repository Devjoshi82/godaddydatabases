import { NextResponse } from 'next/server';
import {
  getActiveCampaign,
  getAllServices,
  getDomainExtensions,
  getMonthlyPlans,
  getPaymentEnvironment,
  getTaxRatePercent,
} from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [
      services,
      monthlyPlans,
      taxRatePercent,
      paymentEnvironment,
      activeCampaign,
      domainExtensions,
    ] = await Promise.all([
      getAllServices(false),
      getMonthlyPlans(false),
      getTaxRatePercent(),
      getPaymentEnvironment(),
      getActiveCampaign(),
      getDomainExtensions(),
    ]);
    return NextResponse.json({
      services,
      monthlyPlans,
      taxRatePercent,
      paymentEnvironment,
      activeCampaign,
      domainExtensions,
    });
  } catch (err) {
    console.error('Services GET error:', err);
    return NextResponse.json({ error: 'Failed to load catalog.' }, { status: 500 });
  }
}
