import type { Destination } from "@waypoint/contracts/destination/destination";

/**
 * A few real places for mocks, converted from Open-Meteo results in English,
 * checked on 2026-11-29. Credits are in this package's README.
 */
export const MOCK_DESTINATIONS: readonly Destination[] = [
  {
    id: "1581130",
    name: "Hanoi",
    region: "Hanoi",
    countryCode: "VN",
    countryName: "Vietnam",
    coordinates: { latitude: 21.0245, longitude: 105.84117 },
    // As the service gives it. It has the same offset as Asia/Ho_Chi_Minh now.
    timeZone: "Asia/Bangkok",
  },
  {
    id: "1566083",
    name: "Ho Chi Minh City",
    region: "Ho Chi Minh City (HCMC)",
    countryCode: "VN",
    countryName: "Vietnam",
    coordinates: { latitude: 10.82302, longitude: 106.62965 },
    timeZone: "Asia/Ho_Chi_Minh",
  },
  {
    id: "1584071",
    name: "Da Lat",
    region: "Lam Dong",
    countryCode: "VN",
    countryName: "Vietnam",
    coordinates: { latitude: 11.94646, longitude: 108.44193 },
    timeZone: "Asia/Ho_Chi_Minh",
  },
  {
    id: "1857910",
    name: "Kyoto",
    region: "Kyoto",
    countryCode: "JP",
    countryName: "Japan",
    coordinates: { latitude: 35.02107, longitude: 135.75385 },
    timeZone: "Asia/Tokyo",
  },
  // A town, not the planet. Its region and country say which Mars it is.
  {
    id: "5199944",
    name: "Mars",
    region: "Pennsylvania",
    countryCode: "US",
    countryName: "United States",
    coordinates: { latitude: 40.6959, longitude: -80.01173 },
    timeZone: "America/New_York",
  },
  // The service gives no region or country name for it.
  {
    id: "1819729",
    name: "Hong Kong",
    countryCode: "HK",
    coordinates: { latitude: 22.27832, longitude: 114.17469 },
    timeZone: "Asia/Hong_Kong",
  },
];
