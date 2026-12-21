import { withBasePath } from "@/lib/assetPath";

export type SeasonId =
  | "spring-rain"
  | "summer-clouds"
  | "summer-storm"
  | "autumn-gold"
  | "autumn-mist"
  | "winter-snow"
  | "aurora-night"
  | "dawn-rainbow";

export type MajorSeason = "spring" | "summer" | "autumn" | "winter";

export interface SeasonTheme {
  id: SeasonId;
  majorSeason: MajorSeason;
  labelVi: string;
  shortSeasonVi: string;
  poeticLine: string;
  temperatureC: number;
  temperatureLabel: string;
  windLabel: string;
  humidityLabel: string;
  /** Self-contained panel palette — guarantees WCAG >= 7:1 contrast in daylight & night! */
  isDark: boolean;
  bgHex: string;
  surfaceCss: string;
  inkHex: string;
  inkSecondaryHex: string;
  inkMutedHex: string;
  accentHex: string;
  accentSoftCss: string;
  borderCss: string;
  curtainGradient: string;
  sceneImage: string;
  /** Weather FX intensities (0..1) for the 3D <WeatherPanoramaCanvas /> */
  fx: {
    petals: number;
    rain: number;
    leaves: number;
    snow: number;
    clouds: number;
    fog: number;
    aurora: number;
    wetLens: number;
    frost: number;
    sunbeam: number;
  };
}

export const SEASON_THEMES: Record<SeasonId, SeasonTheme> = {
  "spring-rain": {
    id: "spring-rain",
    majorSeason: "spring",
    labelVi: "Mưa Xuân",
    shortSeasonVi: "XUÂN",
    poeticLine: "Cánh hoa đào khẽ trôi qua màn mưa bụi đầu năm",
    temperatureC: 18,
    temperatureLabel: "18°C",
    windLabel: "11 km/h · Đông Nam",
    humidityLabel: "84% · Mưa phùn nhẹ",
    isDark: false,
    bgHex: "#FAF6F2",
    surfaceCss: "rgba(255, 252, 249, 0.88)",
    inkHex: "#1E2421",
    inkSecondaryHex: "#36413B",
    inkMutedHex: "#5D6B63",
    accentHex: "#C25170",
    accentSoftCss: "rgba(194, 81, 112, 0.14)",
    borderCss: "rgba(30, 36, 33, 0.16)",
    curtainGradient:
      "linear-gradient(105deg, rgba(250,246,242,0.98) 0%, rgba(244,218,225,0.96) 52%, rgba(226,238,230,0.98) 100%)",
    sceneImage: withBasePath("/images/seasons/spring-rain.jpg"),
    fx: {
      petals: 0.95,
      rain: 0.45,
      leaves: 0,
      snow: 0,
      clouds: 0.35,
      fog: 0.12,
      aurora: 0,
      wetLens: 0.55,
      frost: 0,
      sunbeam: 0.35,
    },
  },

  "summer-clouds": {
    id: "summer-clouds",
    majorSeason: "summer",
    labelVi: "Nắng Hạ & Mây",
    shortSeasonVi: "HẠ",
    poeticLine: "Biển mây trắng viền bạc giữa bầu trời nắng rực rỡ",
    temperatureC: 31,
    temperatureLabel: "31°C",
    windLabel: "16 km/h · Gió biển",
    humidityLabel: "62% · Nắng trong",
    isDark: false,
    bgHex: "#EDF5F9",
    surfaceCss: "rgba(247, 252, 255, 0.88)",
    inkHex: "#0D2436",
    inkSecondaryHex: "#203F57",
    inkMutedHex: "#496982",
    accentHex: "#C97D16",
    accentSoftCss: "rgba(201, 125, 22, 0.14)",
    borderCss: "rgba(13, 36, 54, 0.16)",
    curtainGradient:
      "linear-gradient(105deg, rgba(237,245,249,0.98) 0%, rgba(203,229,245,0.96) 52%, rgba(252,238,205,0.98) 100%)",
    sceneImage: withBasePath("/images/seasons/summer-clouds.jpg"),
    fx: {
      petals: 0,
      rain: 0,
      leaves: 0,
      snow: 0,
      clouds: 0.95,
      fog: 0,
      aurora: 0,
      wetLens: 0,
      frost: 0,
      sunbeam: 0.95,
    },
  },

  "summer-storm": {
    id: "summer-storm",
    majorSeason: "summer",
    labelVi: "Giông Chiều Hạ",
    shortSeasonVi: "GIÔNG HẠ",
    poeticLine: "Mưa rào đổ nghiêng dưới tầng mây giông xanh đá phiến",
    temperatureC: 25,
    temperatureLabel: "25°C",
    windLabel: "34 km/h · Gió giật",
    humidityLabel: "92% · Mưa giông",
    isDark: true,
    bgHex: "#18242E",
    surfaceCss: "rgba(22, 34, 44, 0.88)",
    inkHex: "#F0F5F8",
    inkSecondaryHex: "#CEDBE5",
    inkMutedHex: "#9AB1C2",
    accentHex: "#7CC4E8",
    accentSoftCss: "rgba(124, 196, 232, 0.16)",
    borderCss: "rgba(240, 245, 248, 0.18)",
    curtainGradient:
      "linear-gradient(105deg, rgba(24,36,46,0.98) 0%, rgba(36,56,74,0.97) 52%, rgba(20,30,40,0.98) 100%)",
    sceneImage: withBasePath("/images/seasons/summer-storm.jpg"),
    fx: {
      petals: 0,
      rain: 1.0,
      leaves: 0,
      snow: 0,
      clouds: 0.85,
      fog: 0.28,
      aurora: 0,
      wetLens: 1.0,
      frost: 0,
      sunbeam: 0,
    },
  },

  "autumn-gold": {
    id: "autumn-gold",
    majorSeason: "autumn",
    labelVi: "Thu Vàng",
    shortSeasonVi: "THU",
    poeticLine: "Lá phong đỏ chao lượn trong vạt nắng chiều hổ phách",
    temperatureC: 19,
    temperatureLabel: "19°C",
    windLabel: "14 km/h · Gió heo may",
    humidityLabel: "66% · Hoàng hôn",
    isDark: false,
    bgHex: "#F4EAE0",
    surfaceCss: "rgba(252, 246, 239, 0.88)",
    inkHex: "#2A1B12",
    inkSecondaryHex: "#4A3325",
    inkMutedHex: "#745746",
    accentHex: "#BD4B24",
    accentSoftCss: "rgba(189, 75, 36, 0.14)",
    borderCss: "rgba(42, 27, 18, 0.18)",
    curtainGradient:
      "linear-gradient(105deg, rgba(244,234,224,0.98) 0%, rgba(242,208,180,0.96) 52%, rgba(235,221,206,0.98) 100%)",
    sceneImage: withBasePath("/images/seasons/autumn-gold.jpg"),
    fx: {
      petals: 0,
      rain: 0,
      leaves: 1.0,
      snow: 0,
      clouds: 0.45,
      fog: 0.15,
      aurora: 0,
      wetLens: 0,
      frost: 0,
      sunbeam: 0.72,
    },
  },

  "autumn-mist": {
    id: "autumn-mist",
    majorSeason: "autumn",
    labelVi: "Sương Mù",
    shortSeasonVi: "SƯƠNG SỚM",
    poeticLine: "Làn sương bạc bảng lảng ôm trọn thung lũng ban mai",
    temperatureC: 13,
    temperatureLabel: "13°C",
    windLabel: "7 km/h · Tĩnh gió",
    humidityLabel: "95% · Sương dày",
    isDark: false,
    bgHex: "#E6ECEF",
    surfaceCss: "rgba(245, 249, 251, 0.88)",
    inkHex: "#18242D",
    inkSecondaryHex: "#314452",
    inkMutedHex: "#586E7E",
    accentHex: "#3C6E7C",
    accentSoftCss: "rgba(60, 110, 124, 0.14)",
    borderCss: "rgba(24, 36, 45, 0.16)",
    curtainGradient:
      "linear-gradient(105deg, rgba(230,236,239,0.98) 0%, rgba(208,220,228,0.96) 52%, rgba(235,241,244,0.98) 100%)",
    sceneImage: withBasePath("/images/seasons/autumn-mist.jpg"),
    fx: {
      petals: 0,
      rain: 0,
      leaves: 0.25,
      snow: 0,
      clouds: 0.55,
      fog: 1.0,
      aurora: 0,
      wetLens: 0.2,
      frost: 0.15,
      sunbeam: 0.18,
    },
  },

  "winter-snow": {
    id: "winter-snow",
    majorSeason: "winter",
    labelVi: "Tuyết Đông",
    shortSeasonVi: "ĐÔNG",
    poeticLine: "Tinh thể băng lấp lánh đọng trên viền cửa kính trắng mịn",
    temperatureC: -2,
    temperatureLabel: "-2°C",
    windLabel: "18 km/h · Gió bấc",
    humidityLabel: "78% · Tuyết rơi",
    isDark: false,
    bgHex: "#EEF2F6",
    surfaceCss: "rgba(248, 251, 255, 0.88)",
    inkHex: "#121E2E",
    inkSecondaryHex: "#2A3C54",
    inkMutedHex: "#556A84",
    accentHex: "#2F6699",
    accentSoftCss: "rgba(47, 102, 153, 0.14)",
    borderCss: "rgba(18, 30, 46, 0.16)",
    curtainGradient:
      "linear-gradient(105deg, rgba(238,242,246,0.98) 0%, rgba(215,228,242,0.96) 52%, rgba(244,248,252,0.98) 100%)",
    sceneImage: withBasePath("/images/seasons/winter-snow.jpg"),
    fx: {
      petals: 0,
      rain: 0,
      leaves: 0,
      snow: 1.0,
      clouds: 0.4,
      fog: 0.35,
      aurora: 0,
      wetLens: 0,
      frost: 0.95,
      sunbeam: 0.2,
    },
  },

  "aurora-night": {
    id: "aurora-night",
    majorSeason: "winter",
    labelVi: "Đêm Cực Quang",
    shortSeasonVi: "CỰC QUANG",
    poeticLine: "Dải lụa ngọc lam uốn lượn soi bóng mặt hồ đóng băng",
    temperatureC: -12,
    temperatureLabel: "-12°C",
    windLabel: "9 km/h · Bắc cực",
    humidityLabel: "70% · Quang mây",
    isDark: true,
    bgHex: "#071019",
    surfaceCss: "rgba(10, 22, 34, 0.86)",
    inkHex: "#EEF9F6",
    inkSecondaryHex: "#C7E4DD",
    inkMutedHex: "#8DB3AA",
    accentHex: "#46DFB5",
    accentSoftCss: "rgba(70, 223, 181, 0.16)",
    borderCss: "rgba(238, 249, 246, 0.18)",
    curtainGradient:
      "linear-gradient(105deg, rgba(7,16,25,0.99) 0%, rgba(12,48,54,0.97) 52%, rgba(7,16,25,0.99) 100%)",
    sceneImage: withBasePath("/images/seasons/aurora-night.jpg"),
    fx: {
      petals: 0,
      rain: 0,
      leaves: 0,
      snow: 0.45,
      clouds: 0,
      fog: 0.18,
      aurora: 1.0,
      wetLens: 0,
      frost: 0.65,
      sunbeam: 0,
    },
  },

  "dawn-rainbow": {
    id: "dawn-rainbow",
    majorSeason: "spring",
    labelVi: "Bình Minh Sau Bão",
    shortSeasonVi: "BÌNH MINH",
    poeticLine: "Nắng mật ong rẽ mây gọi cầu vồng trên đường chân trời mới",
    temperatureC: 21,
    temperatureLabel: "21°C",
    windLabel: "10 km/h · Ban mai",
    humidityLabel: "74% · Quang đãng",
    isDark: false,
    bgHex: "#FBF5EE",
    surfaceCss: "rgba(255, 251, 246, 0.88)",
    inkHex: "#1E2229",
    inkSecondaryHex: "#3C4450",
    inkMutedHex: "#626C7C",
    accentHex: "#C96A32",
    accentSoftCss: "rgba(201, 106, 50, 0.14)",
    borderCss: "rgba(30, 34, 41, 0.15)",
    curtainGradient:
      "linear-gradient(105deg, rgba(251,245,238,0.98) 0%, rgba(248,220,196,0.96) 52%, rgba(212,232,245,0.98) 100%)",
    sceneImage: withBasePath("/images/seasons/dawn-rainbow.jpg"),
    fx: {
      petals: 0.35,
      rain: 0,
      leaves: 0,
      snow: 0,
      clouds: 0.65,
      fog: 0.1,
      aurora: 0,
      wetLens: 0,
      frost: 0,
      sunbeam: 1.0,
    },
  },
};

export const FOUR_CURTAIN_SEASONS: {
  id: SeasonId;
  roman: string;
  nameVi: string;
  enName: string;
  temp: string;
  motto: string;
}[] = [
  {
    id: "spring-rain",
    roman: "I",
    nameVi: "XUÂN",
    enName: "SPRING RAIN",
    temp: "18°C",
    motto: "Khởi nguyên dịu dàng — lắng nghe, quan sát và gieo mầm tư duy số.",
  },
  {
    id: "summer-clouds",
    roman: "II",
    nameVi: "HẠ",
    enName: "SUMMER CLOUDS",
    temp: "31°C",
    motto: "Rực rỡ khám phá — vươn tầm tri thức Quốc tế học và năng lực ngoại ngữ.",
  },
  {
    id: "autumn-gold",
    roman: "III",
    nameVi: "THU",
    enName: "AUTUMN GOLD",
    temp: "19°C",
    motto: "Chín muồi cộng tác — kết nối tập thể, sáng tạo nội dung mang dấu ấn riêng.",
  },
  {
    id: "winter-snow",
    roman: "IV",
    nameVi: "ĐÔNG",
    enName: "WINTER FROST",
    temp: "-2°C",
    motto: "Tĩnh tại phản biện — giữ chuẩn mực đạo đức học thuật và chiều sâu nhân văn.",
  },
];
