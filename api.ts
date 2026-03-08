import axios from 'axios';

const TMDB_API_KEY = 'cf2b1e857c56fe94c89146d4729a31c8';
const BASE_URL = 'https://api.themoviedb.org/3';

const tmdbApi = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: TMDB_API_KEY,
    language: 'pt-BR',
  },
});

export const tmdb = {
  getTrending: (type: 'movie' | 'tv') => tmdbApi.get(`/trending/${type}/week`),
  getPopular: (type: 'movie' | 'tv') => tmdbApi.get(`/${type}/popular`),
  getTopRated: (type: 'movie' | 'tv') => tmdbApi.get(`/${type}/top_rated`),
  getUpcoming: () => tmdbApi.get('/movie/upcoming'),
  getGenres: (type: 'movie' | 'tv') => tmdbApi.get(`/genre/${type}/list`),
  getDiscoveryByGenre: (type: 'movie' | 'tv', genreId: number) => 
    tmdbApi.get(`/discover/${type}`, { params: { with_genres: genreId } }),
  getDiscoveryByNetwork: (type: 'movie' | 'tv', networkId: number) => 
    tmdbApi.get(`/discover/${type}`, { params: { with_networks: networkId, watch_region: 'BR' } }),
  getDetails: (type: 'movie' | 'tv', id: number) => tmdbApi.get(`/${type}/${id}`),
  getExternalIds: (type: 'movie' | 'tv', id: number) => tmdbApi.get(`/${type}/${id}/external_ids`),
  getVideos: (type: 'movie' | 'tv', id: number) => tmdbApi.get(`/${type}/${id}/videos`),
  search: (query: string) => tmdbApi.get('/search/multi', { params: { query } }),
};

export const IMAGES = {
  poster: (path: string) => `https://image.tmdb.org/t/p/w500${path}`,
  backdrop: (path: string) => `https://image.tmdb.org/t/p/original${path}`,
};
