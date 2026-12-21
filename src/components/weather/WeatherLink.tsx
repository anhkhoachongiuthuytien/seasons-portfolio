"use client";

import Link from "next/link";
import { type AnchorHTMLAttributes } from "react";
import { type SeasonId } from "@/data/seasons";
import { useWeatherTransition } from "./WeatherTransitionProvider";

interface WeatherLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  targetSeason?: SeasonId;
  children: React.ReactNode;
}

export function WeatherLink({
  href,
  targetSeason,
  onClick,
  children,
  ...rest
}: WeatherLinkProps) {
  const { navigate } = useWeatherTransition();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      href.startsWith("http") ||
      href.startsWith("#")
    ) {
      return;
    }
    e.preventDefault();
    navigate(href, targetSeason);
  };

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
