import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";

async function getOrCreateCart(sessionId: string) {
  let cart = await prisma.cart.findUnique({
    where: { sessionId },
    include: { items: { include: { product: true } } },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { sessionId },
      include: { items: { include: { product: true } } },
    });
  }

  return cart;
}

export async function GET() {
  const cookieStore = await cookies();
  let sessionId = cookieStore.get("cart_session")?.value;

  if (!sessionId) {
    return NextResponse.json({ items: [] });
  }

  const cart = await getOrCreateCart(sessionId);
  return NextResponse.json(cart);
}

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  let sessionId = cookieStore.get("cart_session")?.value;

  if (!sessionId) {
    sessionId = uuidv4();
  }

  const { productId, quantity } = await req.json();

  const cart = await getOrCreateCart(sessionId);

  const existingItem = cart.items.find((item) => item.productId === productId);

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId, quantity },
    });
  }

  const updatedCart = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: { items: { include: { product: true } } },
  });

  const response = NextResponse.json(updatedCart);
  response.cookies.set("cart_session", sessionId, { httpOnly: true, path: "/" });
  return response;
}

export async function DELETE(req: NextRequest) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("cart_session")?.value;
  if (!sessionId) return NextResponse.json({ error: "No cart" }, { status: 404 });

  const { itemId } = await req.json();
  await prisma.cartItem.delete({ where: { id: itemId } });

  const cart = await prisma.cart.findUnique({
    where: { sessionId },
    include: { items: { include: { product: true } } },
  });

  return NextResponse.json(cart);
}
