// API boundary: обычные async-функции без React (нет useState, нет JSX)
import { dealToGame, type Deal, type Game, type GameDetails } from '@/types/game';

const BASE_URL = 'https://www.cheapshark.com/api/1.0';
// CheapShark требует описательный User-Agent у HTTP-клиента
const HEADERS = { 'User-Agent': 'PixelDeals/1.0 (React Native student project)' };

export type GamesPage = {
  games: Game[];
  totalPages: number;
};

// Список игр со скидкой в Steam, page начинается с 1
export async function getGames(
  page: number,
  pageSize: number,
  signal?: AbortSignal
): Promise<GamesPage> {
  const pageNumber = page - 1; // API считает страницы с 0
  const url = `${BASE_URL}/deals?storeID=1&onSale=1&pageSize=${pageSize}&pageNumber=${pageNumber}`;
  const response = await fetch(url, { headers: HEADERS, signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const deals: Deal[] = await response.json();
  return {
    games: deals.map(dealToGame),
    totalPages: Number(response.headers.get('X-Total-Page-Count') ?? 1),
  };
}

// Детали игры: цены во всех магазинах + исторический минимум
export async function getGameDetails(id: string, signal?: AbortSignal): Promise<GameDetails> {
  const response = await fetch(`${BASE_URL}/games?id=${encodeURIComponent(id)}`, {
    headers: HEADERS,
    signal,
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}
