import type { DeadwaxRecord } from "./types";

/**
 * 默认演示数据：虚构专辑。
 *
 * 原组件的 demo 用的是 40 张真实专辑封面（i.scdn.co 热链，版权不属于本项目），
 * 这里换成虚构条目 + CSS 渐变封面，保证 demo 能发布。
 * 想用真实封面：传 records 覆盖，cover 填任意图片 URL 即可。
 */
const cover = (a: string, b: string) => `linear-gradient(145deg, ${a}, ${b})`;

export const defaultRecords: readonly DeadwaxRecord[] = [
  { id: "d01", title: "Night Ferry", artist: "Marlow Kite", meta: "NM · LP", price: "¥248", color: "rgb(228, 166, 185)", textColor: "rgb(21, 19, 15)", cover: cover("#e4a6b9", "#b0627d") },
  { id: "d02", title: "Salt & Static", artist: "The Undertow", meta: "VG+ · LP", price: "¥198", color: "rgb(158, 92, 47)", textColor: "rgb(244, 239, 230)", cover: cover("#9e5c2f", "#5e3418") },
  { id: "d03", title: "Tidal Rooms", artist: "Hana Sato", meta: "VG · 2LP", price: "¥352", color: "rgb(230, 114, 35)", textColor: "rgb(21, 19, 15)", cover: cover("#e67223", "#a8480f") },
  { id: "d04", title: "Paper Cathedral", artist: "Vesper Lane", meta: "VG+ · 2LP", price: "¥368", color: "rgb(148, 48, 57)", textColor: "rgb(244, 239, 230)", cover: cover("#943039", "#5c1a22") },
  { id: "d05", title: "Low Orbit", artist: "Kelvin Fold", meta: "NM · 2LP", price: "¥268", color: "rgb(113, 76, 62)", textColor: "rgb(244, 239, 230)", cover: cover("#714c3e", "#3f2a22") },
  { id: "d06", title: "Concrete Garden", artist: "Ostra", meta: "NM · 2LP", price: "¥268", color: "rgb(51, 51, 52)", textColor: "rgb(244, 239, 230)", cover: cover("#333334", "#141415") },
  { id: "d07", title: "Afterlight", artist: "Ren Okada", meta: "VG+ · 2LP", price: "¥368", color: "rgb(87, 55, 33)", textColor: "rgb(244, 239, 230)", cover: cover("#573721", "#2f1d10") },
  { id: "d08", title: "Signal Bloom", artist: "Mira Vane", meta: "VG · 2LP", price: "¥352", color: "rgb(25, 58, 87)", textColor: "rgb(244, 239, 230)", cover: cover("#193a57", "#0c1e2f") },
  { id: "d09", title: "Harbour Lights", artist: "Elias Wren", meta: "VG+ · LP", price: "¥272", color: "rgb(225, 223, 208)", textColor: "rgb(21, 19, 15)", cover: cover("#e1dfd0", "#b3b0a0") },
  { id: "d10", title: "Copper Sea", artist: "Lune Quartet", meta: "NM · LP", price: "¥208", color: "rgb(117, 75, 36)", textColor: "rgb(244, 239, 230)", cover: cover("#754b24", "#402812") },
  { id: "d11", title: "Neon Archive", artist: "Static Youth", meta: "NM · 2LP", price: "¥328", color: "rgb(49, 47, 44)", textColor: "rgb(244, 239, 230)", cover: cover("#312f2c", "#131211") },
  { id: "d12", title: "Velvet Hours", artist: "Cora Blake", meta: "NM · 2LP", price: "¥288", color: "rgb(94, 67, 87)", textColor: "rgb(244, 239, 230)", cover: cover("#5e4357", "#33202c") },
  { id: "d13", title: "Glass Atlas", artist: "Nova Trent", meta: "VG+ · LP", price: "¥214", color: "rgb(186, 166, 130)", textColor: "rgb(21, 19, 15)", cover: cover("#baa682", "#8a7756") },
  { id: "d14", title: "Hollow Coast", artist: "Wren & Ash", meta: "NM · LP", price: "¥198", color: "rgb(63, 57, 52)", textColor: "rgb(244, 239, 230)", cover: cover("#3f3934", "#1e1b18") },
  { id: "d15", title: "Slow Tide", artist: "Ines Marlow", meta: "NM · 2LP", price: "¥318", color: "rgb(161, 137, 137)", textColor: "rgb(21, 19, 15)", cover: cover("#a18989", "#6f5a5a") },
  { id: "d16", title: "Midnight Fuel", artist: "The Settlers", meta: "NM · LP", price: "¥198", color: "rgb(14, 21, 22)", textColor: "rgb(244, 239, 230)", cover: cover("#0e1516", "#000000") },
  { id: "d17", title: "Rust Chapter", artist: "Owen Pike", meta: "VG+ · 2LP", price: "¥308", color: "rgb(132, 130, 96)", textColor: "rgb(21, 19, 15)", cover: cover("#848260", "#565439") },
  { id: "d18", title: "Parallel Room", artist: "Vega Bloom", meta: "NM · 2LP", price: "¥336", color: "rgb(120, 108, 80)", textColor: "rgb(244, 239, 230)", cover: cover("#786c50", "#463d2a") },
];
