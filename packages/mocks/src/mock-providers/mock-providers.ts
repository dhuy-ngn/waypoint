import type { PlacesProvider } from "@waypoint/contracts/places";
import type { TripRepository } from "@waypoint/contracts/trip";
import {
  createMockNetwork,
  type MockNetwork,
  type MockNetworkOptions,
} from "../mock-network/mock-network";
import { createMockPlacesProvider } from "../places/mock-provider";
import { createMockTripRepository } from "../trips/mock-repository";

export type MockProviders = {
  /** The network that every mock here shares, for its call counters. */
  network: MockNetwork;
  places: PlacesProvider;
  trips: TripRepository;
};

/**
 * Every mock provider, on one network, as the app uses them. The trips look up
 * their destinations with these places. Make it once, as the trips that it
 * creates and changes are kept in memory.
 */
export function createMockProviders(
  options: MockNetworkOptions = {},
): MockProviders {
  const network = createMockNetwork(options);
  const places = createMockPlacesProvider(network);
  return {
    network,
    places,
    trips: createMockTripRepository(network, places),
  };
}
