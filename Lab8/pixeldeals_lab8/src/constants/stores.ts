// Названия магазинов CheapShark по storeID
export const STORES: Record<string, string> = {
  '1': 'Steam',
  '3': 'GreenManGaming',
  '7': 'GOG',
  '8': 'EA App',
  '11': 'Humble Store',
  '13': 'Ubisoft Store',
  '15': 'Fanatical',
  '21': 'WinGameStore',
  '23': 'GameBillet',
  '25': 'Epic Games',
  '27': 'Gamesplanet',
  '30': 'IndieGala',
  '31': 'Blizzard',
  '33': 'DLGamer',
  '35': 'DreamGame',
};

export function getStoreName(storeID: string) {
  return STORES[storeID] ?? `Магазин #${storeID}`;
}
