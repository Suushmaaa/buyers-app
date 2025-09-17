// src/app/api/buyers/import/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { db, buyers, buyerHistory } from '@/db';
import { csvBuyerSchema } from '@/lib/validations';
import Papa from 'papaparse';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!file.name.endsWith('.csv')) {
      return NextResponse.json({ error: 'Please upload a CSV file' }, { status: 400 });
    }

    // Read file content
    const content = await file.text();
    
    // Parse CSV
    const parseResult = Papa.parse(content, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header: string) => header.trim(),
    });

    if (parseResult.errors.length > 0) {
      return NextResponse.json({
        error: 'CSV parsing errors',
        details: parseResult.errors,
      }, { status: 400 });
    }

    const rows = parseResult.data as any[];
    
    if (rows.length === 0) {
      return NextResponse.json({ error: 'CSV file is empty' }, { status: 400 });
    }

    if (rows.length > 200) {
      return NextResponse.json({ 
        error: 'Too many rows. Maximum 200 rows allowed per import.' 
      }, { status: 400 });
    }

    // Validate each row
    const validRows: any[] = [];
    const errors: Array<{ row: number; errors: string[] }> = [];

    rows.forEach((row, index) => {
      const rowNumber = index + 2; // +2 because index starts at 0 and we have header row
      
      try {
        // Clean up row data - remove empty strings and trim whitespace
        const cleanRow = Object.keys(row).reduce((acc, key) => {
          const value = row[key];
          if (typeof value === 'string') {
            const trimmed = value.trim();
            acc[key] = trimmed === '' ? undefined : trimmed;
          } else {
            acc[key] = value;
          }
          return acc;
        }, {} as any);

        // Validate with Zod schema
        const validatedRow = csvBuyerSchema.parse(cleanRow);
        
        // Additional business logic validation
        if (['Apartment', 'Villa'].includes(validatedRow.propertyType) && !validatedRow.bhk) {
          throw new Error('BHK is required for Apartment and Villa properties');
        }

        if (validatedRow.budgetMin && validatedRow.budgetMax && validatedRow.budgetMax < validatedRow.budgetMin) {
          throw new Error('Maximum budget must be greater than or equal to minimum budget');
        }

        validRows.push({
          ...validatedRow,
          rowNumber,
        });
      } catch (error) {
        const errorMessages: string[] = [];
        
        if (error instanceof Error) {
          // Handle Zod validation errors
          if (error.message.includes('Required') || error.message.includes('Invalid')) {
            try {
              const zodError = JSON.parse(error.message);
              if (Array.isArray(zodError)) {
                zodError.forEach((err: any) => {
                  errorMessages.push(`${err.path?.join('.')}: ${err.message}`);
                });
              } else {
                errorMessages.push(error.message);
              }
            } catch {
              errorMessages.push(error.message);
            }
          } else {
            errorMessages.push(error.message);
          }
        } else {
          errorMessages.push('Unknown validation error');
        }

        errors.push({
          row: rowNumber,
          errors: errorMessages,
        });
      }
    });

    // If there are validation errors, return them
    if (errors.length > 0) {
      return NextResponse.json({
        success: false,
        message: `${errors.length} rows have validation errors`,
        errors,
        totalRows: rows.length,
        validRows: validRows.length,
      });
    }

    // Insert valid rows in a transaction
    const insertedBuyers: any[] = [];
    
    try {
      // Use a transaction to ensure all-or-nothing insertion
      await db.transaction(async (tx) => {
        for (const row of validRows) {
          const newBuyer = {
            id: uuidv4(),
            fullName: row.fullName,
            email: row.email || null,
            phone: row.phone,
            city: row.city,
            propertyType: row.propertyType,
            bhk: row.bhk || null,
            purpose: row.purpose,
            budgetMin: row.budgetMin || null,
            budgetMax: row.budgetMax || null,
            timeline: row.timeline,
            source: row.source,
            status: row.status || 'New',
            notes: row.notes || null,
            tags: row.tags || [],
            ownerId: session.user.id,
            createdAt: new Date(),
            updatedAt: new Date(),
          };

          const [insertedBuyer] = await tx.insert(buyers).values(newBuyer).returning();
          insertedBuyers.push(insertedBuyer);

          // Create history entry
          await tx.insert(buyerHistory).values({
            buyerId: insertedBuyer.id,
            changedBy: session.user.id,
            changedAt: new Date(),
            diff: { action: 'imported', data: newBuyer },
          });
        }
      });

      return NextResponse.json({
        success: true,
        message: `Successfully imported ${insertedBuyers.length} buyers`,
        importedCount: insertedBuyers.length,
        totalRows: rows.length,
      });

    } catch (dbError) {
      console.error('Database error during import:', dbError);
      return NextResponse.json({
        error: 'Database error during import. No records were imported.',
        details: dbError instanceof Error ? dbError.message : 'Unknown database error',
      }, { status: 500 });
    }

  } catch (error) {
    console.error('CSV import error:', error);
    return NextResponse.json({
      error: 'Failed to process CSV import',
      details: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}