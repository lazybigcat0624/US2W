import { WCDATATYPE } from "./types";

/**
 * Summer Olympic Games on the level map (US2W demo). The names WC_DATA /
 * WCDATATYPE are kept from 3L2W so shared code is unchanged; `hostNation`
 * holds the host city shown on each tile.
 *
 * Level order comes from utils/wcLevels.ts: LEVEL1_YEAR first, then the
 * rest in date order.
 */
const GAMES: [year: number, hostCity: string][] = [
  [1896, "Athens"],
  [1900, "Paris"],
  [1904, "St Louis"],
  [1908, "London"],
  [1912, "Stockholm"],
  [1920, "Antwerp"],
  [1924, "Paris"],
  [1928, "Amsterdam"],
  [1932, "Los Angeles"],
  [1936, "Berlin"],
  [1948, "London"],
  [1952, "Helsinki"],
  [1956, "Melbourne"],
  [1960, "Rome"],
  [1964, "Tokyo"],
  [1968, "Mexico City"],
  [1972, "Munich"],
  [1976, "Montreal"],
  [1980, "Moscow"],
  [1984, "Los Angeles"],
  [1988, "Seoul"],
  [1992, "Barcelona"],
  [1996, "Atlanta"],
  [2000, "Sydney"],
  [2004, "Athens"],
  [2008, "Beijing"],
  [2012, "London"],
  [2016, "Rio de Janeiro"],
  [2020, "Tokyo"],
  [2024, "Paris"],
  [2028, "Los Angeles"],
];

function games(year: number, hostCity: string): WCDATATYPE {
  return {
    year,
    hostNation: hostCity,
    startDate: "",
    endDate: "",
    drawHeading: "",
    groupStage: [],
    summary: "",
    losses: 0,
    pivots: 0,
    wins: 0,
  };
}

export const WC_DATA: { [key: number]: WCDATATYPE } = Object.fromEntries(
  GAMES.map(([year, hostCity]) => [year, games(year, hostCity)]),
);
