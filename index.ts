export interface Movie {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  media_type: 'movie' | 'tv';
  genres?: { id: number; name: string }[];
  runtime?: number;
  status?: string;
  imdb_id?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
}
