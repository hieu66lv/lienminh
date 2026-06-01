import prisma from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { notFound } from "next/navigation";
import AccountTabs from "./AccountTabs";
import BuyButton from "./BuyButton";

export default async function AccountDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const accountId = parseInt(id);
  if (isNaN(accountId)) notFound();

  const account = await prisma.account.findUnique({
    where: { id: accountId, status: "AVAILABLE" },
    include: { category: true },
  });

  if (!account) notFound();

  const fullData = account.fullData ? JSON.parse(account.fullData) : {};
  const ranked = account.rankedData ? JSON.parse(account.rankedData) : [];
  const images = account.images ? JSON.parse(account.images) : [];

  const tierNames: Record<string, string> = {
    IRON: "Sắt", BRONZE: "Đồng", SILVER: "Bạc", GOLD: "Vàng",
    PLATINUM: "Bạch Kim", EMERALD: "Lục Bảo", DIAMOND: "Kim Cương",
    MASTER: "Cao Thủ", GRANDMASTER: "Đại Cao Thủ", CHALLENGER: "Thách Đấu",
  };

  const rankInfos = ranked.map((r: any) => {
    if (r.tier === "UNRANKED") return `${r.queue}: Chưa xếp hạng`;
    return `${r.queue}: ${tierNames[r.tier] || r.tier} ${r.division} (${r.lp}LP)`;
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* Header */}
      <div className="card p-6 mb-4">
        <div className="flex items-center gap-5">
          <img
            src={`https://ddragon.leagueoflegends.com/cdn/15.10.1/img/profileicon/${account.profileIconId}.png`}
            alt=""
            className="w-20 h-20 rounded-full border-2 border-[rgba(200,170,110,0.3)]"
          />
          <div>
            <h1 className="text-xl font-bold text-[#f0d878]">Account #{account.id}</h1>
            <span className="inline-block mt-1.5 px-3 py-1 text-xs font-semibold rounded-lg" style={{background: 'linear-gradient(135deg, #c8aa6e, #8b6914)', color: '#fff'}}>
              Level {account.level}
            </span>
          </div>
        </div>

        {/* Rank */}
        {rankInfos.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {rankInfos.map((info: string, i: number) => (
              <span key={i} className="px-3 py-1 rounded-lg text-xs text-gray-300 border border-[rgba(200,170,110,0.15)]" style={{background: '#151a30'}}>
                {info}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Price + Buy */}
      <div className="card p-6 mb-4 text-center">
        <span className="text-xs text-gray-500 uppercase tracking-wider">Giá bán</span>
        <div className="text-3xl font-bold text-emerald-400 mt-1 mb-1">{formatPrice(account.price)}</div>
        <span className="text-xs text-gray-500">{account.category?.name}</span>
        <div className="mt-4 max-w-sm mx-auto">
          <BuyButton accountId={account.id} price={account.price} />
        </div>
      </div>

      {/* Images */}
      {images.length > 0 && (
        <div className="card p-5 mb-4">
          <h2 className="text-sm font-semibold text-gray-400 mb-3">Ảnh thông tin</h2>
          <div className="grid grid-cols-2 gap-2">
            {images.map((url: string, i: number) => (
              <img key={i} src={url} alt="" className="w-full rounded-lg border border-[rgba(200,170,110,0.1)]" />
            ))}
          </div>
        </div>
      )}

      {/* Tabs Content */}
      <AccountTabs
        account={{
          championsCount: account.championsCount,
          skinsCount: account.skinsCount,
          chromasCount: account.chromasCount,
          companionsCount: account.companionsCount,
          arenasCount: account.arenasCount,
          boomsCount: account.boomsCount,
          iconsCount: account.iconsCount,
          emotesCount: fullData.emotes?.length || 0,
        }}
        fullData={JSON.stringify(fullData)}
        emoteUrls={await getEmoteUrls(fullData.emotes || [])}
      />
    </div>
  );
}

async function getEmoteUrls(emotes: any[]): Promise<Record<number, string>> {
  if (emotes.length === 0) return {};
  const CDRAGON = "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default";
  let emoteMap: Record<number, string> = {};
  try {
    const resp = await fetch(
      "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/summoner-emotes.json",
      { next: { revalidate: 86400 } }
    );
    const allEmotes = await resp.json();
    for (const e of allEmotes) {
      if (e.id && e.inventoryIcon) {
        const path = e.inventoryIcon.replace("/lol-game-data/assets/", "").toLowerCase();
        emoteMap[e.id] = `${CDRAGON}/${path}`;
      }
    }
  } catch {}
  return emoteMap;
}
