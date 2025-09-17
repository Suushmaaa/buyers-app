// src/app/api/buyers/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { db, buyers, buyerHistory } from '@/db';
import { createBuyerSchema, buyerFiltersSchema } from '@/lib/validations';
import { eq, and, ilike, desc, count } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

// GET /api/buyers - List buyers with filters and pagination
export async function GET(request: NextRequest) {
  try {
    console.log('API: Getting session...');
    const session = await getServerSession(authOptions);
    console.log('API: Session:', session);
    
    if (!session?.user?.id) {
      console.log('API: No session or user ID');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('API: User authenticated:', session.user.email);

    const { searchParams } = new URL(request.url);
    const filters = buyerFiltersSchema.parse({
      search: searchParams.get('search') || undefined,
      city: searchParams.get('city') || undefined,
      propertyType: searchParams.get('propertyType') || undefined,
      status: searchParams.get('status') || undefined,
      timeline: searchParams.get('timeline') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '10'),
    });

    console.log('API: Filters parsed:', filters);

    // Build where conditions
    const conditions = [];
    
    if (filters.search) {
      conditions.push(
       ilike(buyers.fullName, `%${filters.search}%`)
      );
    }
    
   if (filters.city) {
  conditions.push(ilike(buyers.city, `%${filters.city}%`));
}

if (filters.propertyType) {
  conditions.push(ilike(buyers.propertyType, `%${filters.propertyType}%`));
}

if (filters.status) {
  conditions.push(ilike(buyers.status, `%${filters.status}%`));
}

if (filters.timeline) {
  conditions.push(ilike(buyers.timeline, `%${filters.timeline}%`));
}

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    console.log('API: Querying database...');

    // Get total count
    const [totalResult] = await db
      .select({ count: count() })
      .from(buyers)
      .where(whereClause);

    console.log('API: Total count:', totalResult.count);

    // Get paginated results
    const offset = (filters.page - 1) * filters.limit;
    const results = await db
      .select()
      .from(buyers)
      .where(whereClause)
      .orderBy(desc(buyers.updatedAt))
      .limit(filters.limit)
      .offset(offset);

    console.log('API: Found', results.length, 'buyers');

    return NextResponse.json({
      data: results,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total: totalResult.count,
        pages: Math.ceil(totalResult.count / filters.limit),
      },
    });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch buyers',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// POST /api/buyers - Create new buyer
export async function POST(request: NextRequest) {
  try {
    console.log('API: Creating buyer...');
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      console.log('API: No session for POST');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    console.log('API: Request body:', body);
    
    const validatedData = createBuyerSchema.parse(body);
    console.log('API: Data validated');

    const newBuyer = {
      ...validatedData,
      id: uuidv4(),
      ownerId: session.user.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    console.log('API: Inserting buyer...');
    const [result] = await db.insert(buyers).values(newBuyer).returning();

    // Create history entry
    await db.insert(buyerHistory).values({
      buyerId: result.id,
      changedBy: session.user.id,
      changedAt: new Date(),
      diff: { action: 'created', data: validatedData },
    });

    console.log('API: Buyer created successfully');
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('API Error creating buyer:', error);
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to create buyer' }, { status: 500 });
  }
}