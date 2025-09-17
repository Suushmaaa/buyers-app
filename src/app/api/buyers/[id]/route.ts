// src/app/api/buyers/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { db, buyers, buyerHistory, users } from '@/db';
import { updateBuyerSchema } from '@/lib/validations';
import { eq, and, desc } from 'drizzle-orm';

// GET /api/buyers/[id] - Get single buyer with history
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [buyer] = await db
      .select()
      .from(buyers)
      .where(eq(buyers.id, params.id));

    if (!buyer) {
      return NextResponse.json({ error: 'Buyer not found' }, { status: 404 });
    }

    // Get last 5 history entries
    const history = await db
      .select({
        id: buyerHistory.id,
        changedAt: buyerHistory.changedAt,
        diff: buyerHistory.diff,
        changedByName: users.name,
        changedByEmail: users.email,
      })
      .from(buyerHistory)
      .leftJoin(users, eq(buyerHistory.changedBy, users.id))
      .where(eq(buyerHistory.buyerId, params.id))
      .orderBy(desc(buyerHistory.changedAt))
      .limit(5);

    return NextResponse.json({
      ...buyer,
      history,
    });
  } catch (error) {
    console.error('Error fetching buyer:', error);
    return NextResponse.json({ error: 'Failed to fetch buyer' }, { status: 500 });
  }
}

// PUT /api/buyers/[id] - Update buyer
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = updateBuyerSchema.parse(body);

    // Get current buyer to check ownership and concurrency
    const [currentBuyer] = await db
      .select()
      .from(buyers)
      .where(eq(buyers.id, params.id));

    if (!currentBuyer) {
      return NextResponse.json({ error: 'Buyer not found' }, { status: 404 });
    }

    // Check ownership
    if (currentBuyer.ownerId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Check for concurrent updates
    if (validatedData.updatedAt && currentBuyer.updatedAt.getTime() !== validatedData.updatedAt.getTime()) {
      return NextResponse.json({ 
        error: 'Record has been modified by another user. Please refresh and try again.' 
      }, { status: 409 });
    }

    // Calculate diff for history
    const diff: Record<string, { old: any; new: any }> = {};
    Object.keys(validatedData).forEach(key => {
      if (key !== 'id' && key !== 'updatedAt' && validatedData[key as keyof typeof validatedData] !== currentBuyer[key as keyof typeof currentBuyer]) {
        diff[key] = {
          old: currentBuyer[key as keyof typeof currentBuyer],
          new: validatedData[key as keyof typeof validatedData]
        };
      }
    });

    const updateData = {
      ...validatedData,
      updatedAt: new Date(),
    };

    const [updatedBuyer] = await db
      .update(buyers)
      .set(updateData)
      .where(eq(buyers.id, params.id))
      .returning();

    // Create history entry if there were changes
    if (Object.keys(diff).length > 0) {
      await db.insert(buyerHistory).values({
        buyerId: params.id,
        changedBy: session.user.id,
        changedAt: new Date(),
        diff: { action: 'updated', changes: diff },
      });
    }

    return NextResponse.json(updatedBuyer);
  } catch (error) {
    console.error('Error updating buyer:', error);
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to update buyer' }, { status: 500 });
  }
}

// DELETE /api/buyers/[id] - Delete buyer
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get buyer to check ownership
    const [buyer] = await db
      .select()
      .from(buyers)
      .where(eq(buyers.id, params.id));

    if (!buyer) {
      return NextResponse.json({ error: 'Buyer not found' }, { status: 404 });
    }

    // Check ownership
    if (buyer.ownerId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Delete buyer (history will be cascade deleted)
    await db.delete(buyers).where(eq(buyers.id, params.id));

    return NextResponse.json({ message: 'Buyer deleted successfully' });
  } catch (error) {
    console.error('Error deleting buyer:', error);
    return NextResponse.json({ error: 'Failed to delete buyer' }, { status: 500 });
  }
}