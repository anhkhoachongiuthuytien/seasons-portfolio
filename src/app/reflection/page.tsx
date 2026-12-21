import type { Metadata } from "next";
import { DawnReflectionClient } from "@/components/seasons/DawnReflectionClient";

export const metadata: Metadata = {
  title: "Bình minh sau bão · Tổng kết 4 Mùa — Nguyễn Thị Ngọc Như",
  description:
    "Bức toàn cảnh bình minh sau bão, chiêm nghiệm cốt lõi và định hướng chặng tiếp theo tại Khoa Quốc tế học (VNU-USSH).",
};

export default function ReflectionPage() {
  return <DawnReflectionClient />;
}
