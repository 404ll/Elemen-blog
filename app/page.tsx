import type { Metadata } from "next";
import HomeClient from "./HomeClient";

export const metadata: Metadata = {
  title: "elemen 的乌托邦",
  description: "elemen 的个人博客，记录前端、AI 与工程实践。",
};

export default function Home() {
  return <HomeClient />;
}
