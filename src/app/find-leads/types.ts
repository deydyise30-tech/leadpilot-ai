export type PlaceResult = {
  id: string;
  name: string;
  address: string;
  website: string | null;
  phone: string | null;
  rating: number | null;
  ratingCount: number | null;
  mapsUrl: string | null;
};

export type SearchState = {
  places: PlaceResult[];
  error: string | null;
  query: string;
};
