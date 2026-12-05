export const STAND_CATEGORIES = [
  "Todos",
  "General",
  "Manga",
  "Gastronomía",
  "K-Pop",
  "Cosplay",
  "Figuras",
  "Indumentaria",
  "Ilustración",
  "Accesorios",
  "TCG",
  "Artesanía",
];

export const EMPTY_STAND_FORM = {
  id: null,
  number: "",
  name: "",
  category: "General",
  contactName: "",
  accessPassword: "",
  status: "active",
};

export const ORG_TABS = [
  { id: "mesa", label: "Mesa" },
  { id: "killswitch", label: "Control" },
  { id: "stands", label: "Stands" },
  { id: "ganadores", label: "Ganadores" },
];

export const GAME_STATUS_OPTIONS = [
  {
    id: "open",
    label: "Abierto",
    activeClass: "border-ok bg-ok/20 text-ok",
  },
  {
    id: "paused",
    label: "Pausar",
    activeClass: "border-warn bg-warn/20 text-warn",
  },
  {
    id: "closed",
    label: "Cerrar",
    activeClass: "border-danger bg-danger/20 text-danger",
  },
];

export const PRIZE_CAP_PRESETS = [1, 5, 10, 25, 50, 100];

export const STAND_STATUS_FILTERS = [
  { id: "all", label: "Todos" },
  { id: "active", label: "En Juego" },
  { id: "disabled", label: "No juegan" },
];

export const STAND_PAGE_SIZES = [10, 25, 50];

export const SITE_SHARE_BASE_URL = "https://tokyo-street-3va.vercel.app";

export const DEFAULT_ANALYTICS_SUMMARY = {
  total_visits: 0,
  unique_visitors: 0,
  by_source: { instagram: 0, whatsapp: 0, share: 0, direct: 0 },
  by_section: {
    home: 0,
    entradas: 0,
    concursos: 0,
    stands: 0,
    pasaporte: 0,
    panel_stand: 0,
    panel_org: 0,
  },
};
