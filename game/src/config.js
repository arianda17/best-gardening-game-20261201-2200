// Garden tuning: a fixed 1280x720 playfield, scaled to the window.
export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;

export const GRID = { cols: 4, rows: 3, bedW: 230, bedH: 150, gap: 18, originX: 40, originY: 120 };

export const CROPS = [
  { id: 'carrot', name: 'Carrot', seedCost: 5, harvestValue: 12, growDays: 3, bestSeason: 0, color: '#e88a3a' },
  { id: 'tomato', name: 'Tomato', seedCost: 8, harvestValue: 20, growDays: 4, bestSeason: 1, color: '#e53935' },
  { id: 'pumpkin', name: 'Pumpkin', seedCost: 12, harvestValue: 35, growDays: 6, bestSeason: 2, color: '#ff8f00' },
  { id: 'sunflower', name: 'Sunflower', seedCost: 6, harvestValue: 16, growDays: 3, bestSeason: 3, color: '#fdd835' },
];

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 10;
export const DAY_LENGTH = 4; // real seconds per in-game day

export const TOOLS = ['plant', 'water', 'harvest', 'pest'];

export const PALETTE = {
  sky: '#87ceeb', ground: '#5d4037', bed: '#795548', bedDark: '#4e342e',
  water: '#29b6f6', ready: '#66bb6a', seedling: '#a5d6a7', growing: '#43a047',
  panel: '#263238', text: '#eceff1', muted: '#90a4ae', coin: '#ffd54f',
  pest: '#8d6e63',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'greenward.best';