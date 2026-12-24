import { NextResponse } from "next/server";
import { clearTransactionLogs, getTransactionLogs } from "@/lib/tx-log";

export async function GET() {
  return NextResponse.json({ logs: getTransactionLogs() });
}

export async function DELETE() {
  clearTransactionLogs();
  return NextResponse.json({ ok: true });
}
