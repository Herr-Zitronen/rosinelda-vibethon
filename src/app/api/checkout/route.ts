import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db/client";
import { checkout } from "@/server/checkout";
import { requireApi } from "@/server/session";
import { signReceiptToken } from "@/server/receipt-token";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const auth = await requireApi("sales:create");
  if (auth.error) return auth.error;

  const body = await req.json().catch(() => null);
  try {
    const r = await checkout(getDb(), { input: body, userId: auth.session.uid });
    if (r.ok) {
      revalidatePath("/panel/dashboard");
      revalidatePath("/panel/pos");
      return NextResponse.json({ ...r, receiptToken: signReceiptToken(r.invoiceId) }, { status: 201 });
    }
    switch (r.code) {
      case "INVALID":
        return NextResponse.json({ error: r.message, ...r }, { status: 400 });
      case "PRODUCT_UNAVAILABLE":
      case "INSUFFICIENT_STOCK":
        return NextResponse.json({ error: r.message, ...r }, { status: 409 });
      case "PAYMENT_REJECTED":
        revalidatePath("/panel/dashboard");
        return NextResponse.json({ error: r.message, ...r }, { status: 402 });
    }
  } catch (e) {
    console.error("checkout failed", e);
    return NextResponse.json({ error: "No se pudo registrar la venta. No se guardó nada." }, { status: 500 });
  }
}
