"use client";
import { useState } from "react";

const CDN_IMG = "https://ddragon.leagueoflegends.com/cdn/15.10.1/img";
const CDRAGON = "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default";

function lcuPathToCDN(path: string) {
  if (!path) return "";
  const cleaned = path.replace("/lol-game-data/assets/", "").toLowerCase();
  return `${CDRAGON}/${cleaned}`;
}

interface AccountTabsProps {
  account: {
    championsCount: number;
    skinsCount: number;
    chromasCount: number;
    companionsCount: number;
    arenasCount: number;
    boomsCount: number;
    iconsCount: number;
    emotesCount: number;
  };
  fullData: string;
  emoteUrls: Record<number, string>;
}

type TabKey = "champions" | "skins" | "chromas" | "companions" | "arenas" | "booms" | "emotes";

export default function AccountTabs({ account, fullData, emoteUrls }: AccountTabsProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("champions");
  const data = JSON.parse(fullData);

  const champions = data.champions || [];
  const skins = data.skins || [];
  const chromas = data.chromas || [];
  const companions = data.companions || [];
  const arenas = data.arenas || [];
  const booms = data.booms || [];
  const emotes = data.emotes || [];

  const tabs: { key: TabKey; label: string; value: number }[] = [
    { key: "champions", label: "TƯỚNG", value: account.championsCount },
    { key: "skins", label: "SKIN", value: account.skinsCount },
    { key: "chromas", label: "ĐA SẮC", value: account.chromasCount },
    { key: "emotes", label: "EMOTE", value: account.emotesCount },
    { key: "companions", label: "LINH THÚ", value: account.companionsCount },
    { key: "arenas", label: "SÀN ĐẤU", value: account.arenasCount },
    { key: "booms", label: "BOOM", value: account.boomsCount },
  ];

  return (
    <div>
      {/* Tab Buttons */}
      <div className="grid grid-cols-4 md:grid-cols-7 gap-2 mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`stat-card ${activeTab === tab.key ? "active" : ""}`}
          >
            <div className="text-lg font-extrabold text-[#f0d878]">{tab.value}</div>
            <div className="text-[8px] text-[#8b9ab5] uppercase tracking-wider mt-0.5">{tab.label}</div>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="card p-5 animate-fade-in">
        {activeTab === "champions" && (
          <div className="grid grid-cols-5 md:grid-cols-8 gap-2">
            {champions.map((c: any, i: number) => (
              <div key={i} className="text-center">
                <img
                  src={`${CDN_IMG}/champion/${c.alias}.png`}
                  alt={c.name}
                  className="w-full rounded-lg border border-[rgba(200,170,110,0.1)]"
                />
                <p className="text-[8px] text-gray-500 mt-1 truncate">{c.name}</p>
              </div>
            ))}
            {champions.length === 0 && <p className="text-gray-600 col-span-full text-center py-4 text-sm">Không có dữ liệu</p>}
          </div>
        )}

        {activeTab === "skins" && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {skins.map((s: any, i: number) => (
              <div key={i} className="rounded-lg overflow-hidden border border-[rgba(200,170,110,0.1)]">
                <img
                  src={s.tilePath ? lcuPathToCDN(s.tilePath) : `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${s.championAlias}_0.jpg`}
                  alt={s.name}
                  className="w-full h-24 object-cover"
                />
                <p className="text-[10px] text-gray-400 p-1.5 text-center truncate" style={{background: '#151a30'}}>{s.name}</p>
              </div>
            ))}
            {skins.length === 0 && <p className="text-gray-600 col-span-full text-center py-4 text-sm">Không có dữ liệu</p>}
          </div>
        )}

        {activeTab === "chromas" && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {chromas.map((s: any, i: number) => (
              <div key={i} className="rounded-lg overflow-hidden border border-[rgba(200,170,110,0.1)]">
                <img
                  src={s.chromaPath ? lcuPathToCDN(s.chromaPath) : (s.tilePath ? lcuPathToCDN(s.tilePath) : `${CDN_IMG}/champion/${s.championAlias}.png`)}
                  alt={s.name}
                  className="w-full h-24 object-cover"
                />
                <p className="text-[9px] text-gray-400 p-1 text-center truncate" style={{background: '#151a30'}}>{s.name}</p>
              </div>
            ))}
            {chromas.length === 0 && <p className="text-gray-600 col-span-full text-center py-4 text-sm">Không có dữ liệu</p>}
          </div>
        )}

        {activeTab === "companions" && (
          <div className="space-y-4">
            {["Mythic", "Legendary", "Epic", "Default"].map((rarity) => {
              const group = companions.filter((c: any) => c.rarity === rarity);
              if (group.length === 0) return null;
              const labels: Record<string, string> = { Default: "Thường", Epic: "Sử Thi", Legendary: "Huyền Thoại", Mythic: "Thần Thoại" };
              return (
                <div key={rarity}>
                  <h3 className="text-xs font-semibold text-[#c8aa6e] mb-2">{labels[rarity]} ({group.length})</h3>
                  <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                    {group.map((c: any, i: number) => (
                      <div key={i} className="text-center">
                        <img
                          src={c.icon ? lcuPathToCDN(c.icon) : `${CDN_IMG}/profileicon/1.png`}
                          alt={c.name}
                          title={c.name}
                          className="w-full aspect-square rounded-lg border border-[rgba(200,170,110,0.1)] object-cover"
                        />
                        <p className="text-[8px] text-gray-500 mt-0.5 truncate">{c.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            {companions.length === 0 && <p className="text-gray-600 text-center py-4 text-sm">Không có dữ liệu</p>}
          </div>
        )}

        {activeTab === "arenas" && (
          <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
            {arenas.map((a: any, i: number) => (
              <div key={i} className="text-center">
                <img
                  src={a.icon ? lcuPathToCDN(a.icon) : `${CDN_IMG}/profileicon/1.png`}
                  alt={a.name}
                  title={a.name}
                  className="w-full aspect-square rounded-lg border border-[rgba(200,170,110,0.1)] object-cover"
                />
                <p className="text-[8px] text-gray-500 mt-1 truncate">{a.name}</p>
              </div>
            ))}
            {arenas.length === 0 && <p className="text-gray-600 col-span-full text-center py-4 text-sm">Không có dữ liệu</p>}
          </div>
        )}

        {activeTab === "booms" && (
          <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
            {booms.map((b: any, i: number) => (
              <div key={i} className="text-center">
                <img
                  src={b.icon ? lcuPathToCDN(b.icon) : `${CDN_IMG}/profileicon/1.png`}
                  alt={b.name}
                  title={b.name}
                  className="w-full aspect-square rounded-lg border border-[rgba(200,170,110,0.1)] object-cover"
                />
                <p className="text-[8px] text-gray-500 mt-1 truncate">{b.name}</p>
              </div>
            ))}
            {booms.length === 0 && <p className="text-gray-600 col-span-full text-center py-4 text-sm">Không có dữ liệu</p>}
          </div>
        )}

        {activeTab === "emotes" && (
          <div className="grid grid-cols-5 md:grid-cols-8 gap-2">
            {emotes.map((em: any, i: number) => {
              const imgUrl = emoteUrls[em.itemId] || "";
              return imgUrl ? (
                <img key={i} src={imgUrl} alt="" className="w-full aspect-square rounded-lg border border-[rgba(200,170,110,0.1)] object-cover" style={{background: '#151a30'}} />
              ) : (
                <div key={i} className="w-full aspect-square rounded-lg border border-[rgba(200,170,110,0.1)] flex items-center justify-center text-sm" style={{background: '#151a30'}}>😄</div>
              );
            })}
            {emotes.length === 0 && <p className="text-gray-600 col-span-full text-center py-4 text-sm">Không có dữ liệu</p>}
          </div>
        )}
      </div>
    </div>
  );
}
