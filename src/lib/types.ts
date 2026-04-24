export type TmdbFilm = {
  id: number;
  title: string;
  overview: string;
  runtime: number | null;
  posterPath: string | null;
  backdropPath: string | null;
  backdrops: string[];
  genres: string[];
  director: string | null;
  cast: { name: string; character: string; profilePath: string | null }[];
  releaseDate: string;
  voteAverage: number;
  tagline: string | null;
};

export type DiaryEntry = {
  letterboxdUri: string;
  name: string;
  year: number;
  rating: number | null;
  rewatch: boolean;
  tags: string[];
  review: string | null;
  watchedDate: string;
  entryDate: string;
  tmdb: TmdbFilm | null;
};

export type MonthStats = {
  count: number;
  uniqueFilms: number;
  firstWatches: number;
  rewatches: number;
  avgRating: number;
  totalRuntimeMin: number;
  topGenres: [string, number][];
  topDirectors: [string, number][];
  topDecades: [string, number][];
  fiveStars: DiaryEntry[];
  highestRated: DiaryEntry[];
  reviewed: DiaryEntry[];
};

export type MonthBucket = {
  year: number;
  month: number;
  label: string;
  key: string;
  films: DiaryEntry[];
  stats: MonthStats;
};

export type YearStats = {
  count: number;
  uniqueFilms: number;
  avgRating: number;
  totalRuntimeMin: number;
  firstWatches: number;
  rewatches: number;
  reviews: number;
  topGenres: [string, number][];
  topDirectors: [string, number][];
  topDecades: [string, number][];
  fiveStars: DiaryEntry[];
  fourHalfPlus: DiaryEntry[];
  favoriteOfYear: DiaryEntry | null;
  mostWatchedMonth: { label: string; count: number } | null;
  longest: DiaryEntry | null;
  oldest: DiaryEntry | null;
  newest: DiaryEntry | null;
};

export type ListItem = {
  position: number;
  name: string;
  year: number;
  listUrl: string;
  note: string | null;
  entry: DiaryEntry | null;
  tmdb: TmdbFilm | null;
};

export type YearBucket = {
  year: number;
  entries: DiaryEntry[];
  months: MonthBucket[];
  stats: YearStats;
  favorites: DiaryEntry[];
  topList: ListItem[];
};

export type SiteData = {
  profile: {
    name: string;
    username: string;
    location: string;
  };
  years: YearBucket[];
  allTime: YearStats;
  allTimeFavorites: DiaryEntry[];
  favouriteList: ListItem[];
  monthlyFavourite: Record<string, ListItem>;
};
