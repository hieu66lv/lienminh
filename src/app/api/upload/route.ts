import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

// POST /api/upload - Upload JSON from checker to create account
export async function POST(req: NextRequest) {
  // Verify admin
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload || payload.role !== "ADMIN") {
    return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { accountData, price, loginEmail, loginPassword, categoryId, images } = body;

    if (!accountData) {
      return NextResponse.json({ error: "Thiếu dữ liệu account" }, { status: 400 });
    }

    const account = accountData.account || {};
    const counts = accountData.counts || {};
    const ranked = accountData.ranked || [];

    // Build title
    let rankStr = "";
    for (const r of ranked) {
      if (r.tier && r.tier !== "UNRANKED") {
        rankStr = `${r.queue} ${r.tier} ${r.division || ""}`;
        break;
      }
    }

    let title = `Acc Level ${account.level || 0}`;
    if (rankStr) title += ` - ${rankStr}`;
    title += ` - ${counts.skins || 0} Skin`;

    // Create account in database
    const newAccount = await prisma.account.create({
      data: {
        categoryId: categoryId || 1,
        title,
        price: price || 0,
        riotName: account.name || "",
        riotTag: account.tag || "",
        level: account.level || 0,
        rankedData: JSON.stringify(ranked),
        championsCount: counts.champions || 0,
        skinsCount: counts.skins || 0,
        chromasCount: counts.chromas || 0,
        iconsCount: counts.icons || 0,
        emotesCount: counts.emotes || 0,
        companionsCount: counts.companions || 0,
        arenasCount: counts.arenas || 0,
        boomsCount: counts.booms || 0,
        profileIconId: account.profileIconId || 1,
        fullData: JSON.stringify(accountData),
        loginEmail: loginEmail || "",
        loginPassword: loginPassword || "",
        images: images ? JSON.stringify(images) : null,
      },
    });

    return NextResponse.json({
      message: "Upload thành công",
      accountId: newAccount.id,
      title: newAccount.title,
    });
  } catch (error: any) {
    return NextResponse.json({ error: "Lỗi: " + error.message }, { status: 500 });
  }
}
