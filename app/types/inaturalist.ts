// iNaturalist API Response Types
// Based on https://api.inaturalist.org/v1/docs/

export interface INatPhoto {
  id: number;
  license_code: string | null;
  url: string;
  attribution: string;
  original_dimensions?: {
    width: number;
    height: number;
  };
}

export interface INatTaxon {
  id: number;
  name: string;
  rank: string;
  rank_level: number;
  is_active: boolean;
  ancestry?: string;
  min_species_ancestry?: string;
  iconic_taxon_id?: number;
  iconic_taxon_name?: string;
  preferred_common_name?: string;
  default_photo?: INatPhoto;
}

export interface INatUser {
  id: number;
  login: string;
  name?: string;
  icon?: string;
  icon_url?: string;
}

export interface INatObservation {
  id: number;
  observed_on: string;
  observed_on_string: string;
  time_observed_at: string | null;
  created_at: string;
  updated_at: string;
  quality_grade: "research" | "needs_id" | "casual";
  location: string | null;
  place_guess: string | null;
  latitude: number | null;
  longitude: number | null;
  positional_accuracy: number | null;
  user: INatUser;
  taxon: INatTaxon;
  photos: INatPhoto[];
  num_identification_agreements: number;
  num_identification_disagreements: number;
  captive: boolean;
  uri: string;
  description: string | null;
  species_guess: string | null;
  obscured: boolean;
  geoprivacy: string | null;
}

export interface INatObservationsResponse {
  total_results: number;
  page: number;
  per_page: number;
  results: INatObservation[];
}

export interface INatTaxaResponse {
  total_results: number;
  page: number;
  per_page: number;
  results: INatTaxon[];
}

export interface CommunitySightingsData {
  observations: INatObservation[];
  totalCount: number;
  taxonId?: number;
}
