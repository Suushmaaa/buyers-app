// src/app/api/buyers/export/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { db, buyers } from '@/db';
import { eq, and, ilike, desc } from 'drizzle-orm';
import Papa from 'papaparse';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);

    const filters = {
      search: searchParams.get('search') || undefined,
      city: searchParams.get('city') || undefined,
      propertyType: searchParams.get('propertyType') || undefined,
      status: searchParams.get('status') || undefined,
      timeline: searchParams.get('timeline') || undefined,
    };

    const conditions = [];
    if (filters.search) conditions.push(ilike(buyers.fullName, `%${filters.search}%`));
    if (filters.city) conditions.push(eq(buyers.city, filters.city));
    if (filters.propertyType) conditions.push(eq(buyers.propertyType, filters.propertyType));
    if (filters.status) conditions.push(eq(buyers.status, filters.status));
    if (filters.timeline) conditions.push(eq(buyers.timeline, filters.timeline));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const results = await db
      .select()
      .from(buyers)
      .where(whereClause)
      .orderBy(desc(buyers.updatedAt));

    const csvData = results.map(buyer => ({
      fullName: buyer.fullName,
      email: buyer.email || '',
      phone: buyer.phone,
      city: buyer.city,
      propertyType: buyer.propertyType,
      bhk: buyer.bhk || '',
      purpose: buyer.purpose,
      budgetMin: buyer.budgetMin || '',
      budgetMax: buyer.budgetMax || '',
      timeline: buyer.timeline,
      source: buyer.source,
      notes: buyer.notes || '',
      tags: buyer.tags ? buyer.tags.join(', ') : '',
      status: buyer.status,
      createdAt: buyer.createdAt ? new Date(buyer.createdAt).toISOString() : '',
      updatedAt: buyer.updatedAt ? new Date(buyer.updatedAt).toISOString() : '',
    }));

    const csv = Papa.unparse(csvData, { header: true });

    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `buyers-export-${timestamp}.csv`;

    return new NextResponse(new TextEncoder().encode(csv), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-cache',
      },
    });

  } catch (error) {
    console.error('CSV export error:', error);
    return NextResponse.json({
      error: 'Failed to export CSV',
      details: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
