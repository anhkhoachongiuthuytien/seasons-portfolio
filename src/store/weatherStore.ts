"use client";

import { create } from "zustand";
import { type SeasonId } from "@/data/seasons";

interface WeatherState {
  activeSeason: SeasonId;
  seasonProgress: number; // 0..1 across horizontal panorama
  horizontalVelocity: number; // positive when scrolling right -> wind blows left!
  curtainSeason: SeasonId | null;
  setWeather: (payload: {
    activeSeason?: SeasonId;
    seasonProgress?: number;
    horizontalVelocity?: number;
    curtainSeason?: SeasonId | null;
  }) => void;
}

export const useWeatherStore = create<WeatherState>((set) => ({
  activeSeason: "spring-rain",
  seasonProgress: 0,
  horizontalVelocity: 0,
  curtainSeason: null,

  setWeather: (payload) =>
    set((state) => ({
      activeSeason: payload.activeSeason ?? state.activeSeason,
      seasonProgress: payload.seasonProgress ?? state.seasonProgress,
      horizontalVelocity:
        payload.horizontalVelocity !== undefined
          ? payload.horizontalVelocity
          : state.horizontalVelocity,
      curtainSeason:
        payload.curtainSeason !== undefined
          ? payload.curtainSeason
          : state.curtainSeason,
    })),
}));
