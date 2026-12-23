import { siteMetadata } from "@/config/site";
import Poker from "./Poker";
import "./table.css";
import "./club.css";

export const metadata = siteMetadata(
  "/apps/poker",
  "River Club · 德州扑克",
  "好友私人牌桌，2 至 9 人在线娱乐。仅使用虚拟筹码。",
  {
    icon: "/apps/poker/mark.svg",
    image: "/apps/poker.webp",
  },
);

export default function PokerPage() {
  return <Poker />;
}
