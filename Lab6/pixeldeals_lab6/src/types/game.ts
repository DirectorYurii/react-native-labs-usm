// Ответ CheapShark API: одна «сделка» (скидка на игру в магазине)
export type Deal = {
  dealID: string;
  gameID: string;
  title: string;
  salePrice: string;
  normalPrice: string;
  savings: string;
  steamRatingPercent: string;
  steamRatingText: string | null;
  steamAppID: string | null;
  thumb: string;
  releaseDate: number;
};

// Единая модель игры, с которой работает UI (и для API, и для локальных игр)
export type Game = {
  id: string;
  title: string;
  description: string;
  price: number;
  oldPrice: number | null;
  image: string | null;
  rating: number | null;
  source: 'remote' | 'local';
};

export function getSteamImage(steamAppID: string | null, fallback: string) {
  return steamAppID
    ? `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${steamAppID}/header.jpg`
    : fallback;
}

// Преобразование ответа API в модель UI
export function dealToGame(deal: Deal): Game {
  const rating = Number(deal.steamRatingPercent);
  return {
    id: deal.gameID,
    title: deal.title,
    description: deal.steamRatingText ? `Steam: ${deal.steamRatingText}` : 'Нет отзывов в Steam',
    price: Number(deal.salePrice),
    oldPrice: Number(deal.normalPrice),
    image: getSteamImage(deal.steamAppID, deal.thumb),
    rating: rating > 0 ? rating : null,
    source: 'remote',
  };
}

// Ответ CheapShark API /games?id=...
export type GameDetails = {
  info: { title: string; steamAppID: string | null; thumb: string };
  cheapestPriceEver: { price: string; date: number };
  deals: { storeID: string; dealID: string; price: string; retailPrice: string; savings: string }[];
};
