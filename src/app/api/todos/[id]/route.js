import { NextResponse } from "next/server";
import { connectDB, Todo } from "../../../../lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(req, { params }) {
    try {
        const { id } = params;
        const { title, done } = await req.json();
        await connectDB();
        const updates = {};
        if (title !== undefined) updates.title = String(title).trim();
        if (done !== undefined) updates.done = !!done;
        const doc = await Todo.findByIdAndUpdate(id, updates, { new: true }).lean();
        if (!doc) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
        return NextResponse.json({ ok: true, todo: doc });
    } catch (err) {
        return NextResponse.json({ ok: false, error: err?.message || "Failed to update" }, { status: 500 });
    }
}

export async function DELETE(_req, { params }) {
  try {
    const { id } = await params;
    await connectDB();
    const res = await Todo.findByIdAndDelete(id);
    if (!res) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Failed to delete" },
      { status: 500 }
    );
  }
}
