import type { Metadata } from "next";
import { HorizontalPanoramaClient } from "@/components/seasons/HorizontalPanoramaClient";

export const metadata: Metadata = {
  title: "Hành lang 07 Mùa · Nguyễn Thị Ngọc Như (25032198)",
  description:
    "Hành lang cuộn ngang qua 07 khung cửa sổ thời tiết từ Mưa Xuân đến Đêm Cực Quang.",
};

export default function ProjectsPage() {
  return <HorizontalPanoramaClient />;
}
