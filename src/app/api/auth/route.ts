import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { hashPassword, verifyPassword, createToken } from "@/lib/auth";

// POST /api/auth/register
export async function POST(req: NextRequest) {
  const url = new URL(req.url);
  const action = url.searchParams.get("action");

  if (action === "register") {
    return handleRegister(req);
  }
  return handleLogin(req);
}

async function handleRegister(req: NextRequest) {
  try {
    const { username, password, email, displayName } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ error: "Thiếu tên đăng nhập hoặc mật khẩu" }, { status: 400 });
    }
    if (username.length < 3) {
      return NextResponse.json({ error: "Tên đăng nhập phải ít nhất 3 ký tự" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Mật khẩu phải ít nhất 6 ký tự" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing) {
      return NextResponse.json({ error: "Tên đăng nhập đã tồn tại" }, { status: 400 });
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        username,
        email: email || null,
        passwordHash,
        displayName: displayName || username,
      },
    });

    const token = createToken({ userId: user.id, username: user.username, role: user.role });

    return NextResponse.json({
      token,
      user: { id: user.id, username: user.username, displayName: user.displayName, role: user.role, balance: user.balance },
    });
  } catch (error: any) {
    return NextResponse.json({ error: "Lỗi server: " + error.message }, { status: 500 });
  }
}

async function handleLogin(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ error: "Thiếu tên đăng nhập hoặc mật khẩu" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { username } });
    if (!user || !user.isActive) {
      return NextResponse.json({ error: "Sai tên đăng nhập hoặc mật khẩu" }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Sai tên đăng nhập hoặc mật khẩu" }, { status: 401 });
    }

    const token = createToken({ userId: user.id, username: user.username, role: user.role });

    return NextResponse.json({
      token,
      user: { id: user.id, username: user.username, displayName: user.displayName, role: user.role, balance: user.balance },
    });
  } catch (error: any) {
    return NextResponse.json({ error: "Lỗi server: " + error.message }, { status: 500 });
  }
}
