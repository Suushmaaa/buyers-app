import { NextResponse } from "next/server";
import { db } from "@/db";
import { buyers } from "@/db/schema";

export async function GET() {
  try {
    const cities = await db.selectDistinct({ city: buyers.city }).from(buyers);
    const propertyTypes = await db.selectDistinct({ propertyType: buyers.propertyType }).from(buyers);
    const statuses = await db.selectDistinct({ status: buyers.status }).from(buyers);

    return NextResponse.json({
      cities: cities.map((c) => c.city).filter(Boolean),
      propertyTypes: propertyTypes.map((p) => p.propertyType).filter(Boolean),
      statuses: statuses.map((s) => s.status).filter(Boolean),
    });
  } catch (error) {
    console.error("Error fetching filter options:", error);
    return NextResponse.json({ error: "Failed to load filters" }, { status: 500 });
  }
}
