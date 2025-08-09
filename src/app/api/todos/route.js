import { NextResponse } from "next/server";
import { connectDB, Todo } from "../../../lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// force SSR 
export async function GET() {
  try {
  await connectDB();
  const todos = await Todo.find({}).sort({ createdAt: -1 }).limit(200).lean();
    return NextResponse.json({ ok: true, todos });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Failed to fetch" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const { title } = await req.json();
    if (!title || typeof title !== "string") {
      return NextResponse.json(
        { ok: false, error: "Title is required" },
        { status: 400 }
      );
    }
  await connectDB();
  const created = await Todo.create({ title: title.trim() });
  return NextResponse.json({ ok: true, todo: JSON.parse(JSON.stringify(created)) }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Failed to create" },
      { status: 500 }
    );
  }
}

 
