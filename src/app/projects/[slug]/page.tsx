import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAdjacentProjects,
  getProjectBySlug,
  PROJECTS,
} from "@/data/portfolio";
import { SEASON_THEMES } from "@/data/seasons";
import { SeasonWindowDetailClient } from "@/components/seasons/SeasonWindowDetailClient";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Không tìm thấy dự án" };
  const theme = SEASON_THEMES[project.seasonId];
  return {
    title: `${project.code} · ${theme.labelVi} (${theme.temperatureLabel}) — ${project.title}`,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();
  const { prev, next } = getAdjacentProjects(slug);

  return (
    <SeasonWindowDetailClient
      project={project}
      prevProject={prev}
      nextProject={next}
    />
  );
}
