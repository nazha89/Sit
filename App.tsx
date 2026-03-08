import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, Play, Plus, Info, X, LogOut, Heart, 
  Star, Film, 
  Tv, Home, ChevronLeft, Share2, 
  Check, PlayCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { tmdb, IMAGES } from './services/api';
import { Movie, User } from './types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Auth Component
const AuthPage = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mockUser: User = {
      id: '1',
      name: email.split('@')[0],
      email,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`
    };
    localStorage.setItem('user', JSON.stringify(mockUser));
    onLogin(mockUser);
  };

  return (
    <div className="fixed inset-0 bg-[#0a0a0a] flex items-center justify-center p-4 z-50">
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1574267432553-4b4628081c31?auto=format&fit=crop&q=80" 
          className="w-full h-full object-cover opacity-20"
          alt="bg"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-[#0a0a0a]" />
      </div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md bg-black/80 backdrop-blur-xl p-8 rounded-2xl border border-white/10 shadow-2xl"
      >
        <h1 className="text-4xl font-black text-[#e50914] mb-8 text-center tracking-tighter">CINEFLIX</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input 
              type="email" 
              placeholder="Email ou número de telefone"
              className="w-full bg-[#333] border-none rounded-md px-4 py-4 text-white placeholder-gray-400 focus:ring-2 focus:ring-[#e50914]"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <input 
              type="password" 
              placeholder="Senha"
              className="w-full bg-[#333] border-none rounded-md px-4 py-4 text-white placeholder-gray-400 focus:ring-2 focus:ring-[#e50914]"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button className="w-full bg-[#e50914] text-white font-bold py-4 rounded-md transition-transform hover:scale-[1.02] active:scale-[0.98]">
            {isLogin ? 'Entrar' : 'Cadastrar'}
          </button>
        </form>
        <div className="mt-6 text-gray-400 text-center">
          {isLogin ? 'Novo por aqui?' : 'Já tem conta?'} 
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-white font-bold ml-2 hover:underline"
          >
            {isLogin ? 'Assine agora' : 'Entre aqui'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// Main App Component
const App = () => {
  const [user, setUser] = useState<User | null>(null);
  const [featured, setFeatured] = useState<Movie | null>(null);
  const [sections, setSections] = useState<{title: string, movies: Movie[]}[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [showPlayer, setShowPlayer] = useState(false);
  const [showTrailerInDetails, setShowTrailerInDetails] = useState(false);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [myList, setMyList] = useState<Movie[]>([]);
  const [, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [showSplash, setShowSplash] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      triggerSplash();
    }
    
    const savedList = localStorage.getItem('myList');
    if (savedList) setMyList(JSON.parse(savedList));

    fetchInitialData();
  }, []);

  const triggerSplash = () => {
    setShowSplash(true);
    // Tenta tocar o som imediatamente
    const playSound = () => {
      if (audioRef.current) {
        audioRef.current.volume = 0.6;
        audioRef.current.play().catch(e => {
          console.log("Audio play blocked, waiting for interaction", e);
          // Se falhar, tentamos em qualquer clique na página como fallback
          const retry = () => {
            audioRef.current?.play();
            window.removeEventListener('click', retry);
          };
          window.addEventListener('click', retry);
        });
      }
    };
    
    playSound();
    
    setTimeout(() => {
      setShowSplash(false);
    }, 4500); // Um pouco mais de tempo para a música suave
  };

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    triggerSplash();
  };

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [trending, netflix, hbo, disney, horror, action, suspense] = await Promise.all([
        tmdb.getTrending('movie'),
        tmdb.getDiscoveryByNetwork('tv', 213), // Netflix
        tmdb.getDiscoveryByNetwork('tv', 49),  // HBO
        tmdb.getDiscoveryByNetwork('tv', 2739), // Disney+
        tmdb.getDiscoveryByGenre('movie', 27), // Horror
        tmdb.getDiscoveryByGenre('movie', 28), // Action
        tmdb.getDiscoveryByGenre('movie', 53), // Thriller
      ]);

      const driveMovie: Movie = {
        id: 999999,
        title: 'Filme Teste (Drive)',
        overview: 'Este é um filme de teste hospedado diretamente no Google Drive para validar a integração do player customizado sem anúncios.',
        poster_path: '/u699SUnS6Y9vS9S78O8RUnzInT5.jpg',
        backdrop_path: '/u699SUnS6Y9vS9S78O8RUnzInT5.jpg',
        vote_average: 9.9,
        release_date: '2024-01-01',
        media_type: 'movie'
      };

      const mainFeatured = trending.data.results[Math.floor(Math.random() * 10)];
      setFeatured(mainFeatured);

      setSections([
        { title: 'Exclusivos', movies: [driveMovie, ...trending.data.results.slice(0, 5)] },
        { title: 'Originais Netflix', movies: netflix.data.results },
        { title: 'Sucessos HBO', movies: hbo.data.results },
        { title: 'Mundo Disney+', movies: disney.data.results },
        { title: 'Filmes em Alta', movies: trending.data.results },
        { title: 'Ação Adrenalina', movies: action.data.results },
        { title: 'Terror e Calafrios', movies: horror.data.results },
        { title: 'Suspense e Mistério', movies: suspense.data.results },
      ]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (q.length > 2) {
      const res = await tmdb.search(q);
      setSearchResults(res.data.results.filter((m: any) => m.poster_path));
    } else {
      setSearchResults([]);
    }
  };

  const toggleMyList = (movie: Movie) => {
    const exists = myList.find(m => m.id === movie.id);
    let newList;
    if (exists) {
      newList = myList.filter(m => m.id !== movie.id);
    } else {
      newList = [...myList, movie];
    }
    setMyList(newList);
    localStorage.setItem('myList', JSON.stringify(newList));
  };

  const getPlayerUrl = () => {
    if (!selectedMovie) return '';
    // Check for the Google Drive test file
    if (selectedMovie.title === 'Filme Teste (Drive)') {
      return 'https://drive.google.com/file/d/0B3nSFjJ7JT6ibFVSWmZBd2xEeGc/preview';
    }
    
    const type = selectedMovie.media_type === 'tv' ? 'serie' : 'filme';
    // Use TMDB ID for series and IMDB ID or TMDB ID for movies based on typical API providers
    // We'll prioritize IMDB ID for movies if available
    const id = selectedMovie.imdb_id || selectedMovie.id;
    return `https://playerflixapi.com/${type}/${id}`;
  };

  const openMovie = async (movie: Movie) => {
    setLoading(true);
    try {
      const [details, ext, videos] = await Promise.all([
        tmdb.getDetails(movie.media_type || 'movie', movie.id),
        tmdb.getExternalIds(movie.media_type || 'movie', movie.id),
        tmdb.getVideos(movie.media_type || 'movie', movie.id)
      ]);
      
      const trailer = videos.data.results.find((v: any) => v.type === 'Trailer' && v.site === 'YouTube');
      setTrailerKey(trailer?.key || null);
      setSelectedMovie({ ...movie, ...details.data, ...ext.data });
      setShowPlayer(false);
      setShowTrailerInDetails(false);
    } catch (e) {
      setSelectedMovie(movie);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <AuthPage onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-[#020202] text-white font-['Inter'] selection:bg-[#e50914] overflow-x-hidden">
      {/* URL de um som cinematográfico suave */}
      <audio 
        ref={audioRef} 
        src="https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3" 
        preload="auto" 
      />
      
      {/* Splash Screen */}
      <AnimatePresence>
        {showSplash && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="fixed inset-0 z-[1000] bg-black flex items-center justify-center overflow-hidden"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: [0.8, 1.1, 1], opacity: 1 }}
              transition={{ duration: 2, times: [0, 0.7, 1] }}
              className="relative"
            >
              <h1 className="text-6xl md:text-8xl font-black text-[#e50914] tracking-tighter shadow-red-500/50 drop-shadow-[0_0_20px_rgba(229,9,20,0.8)]">
                CINEFLIX
              </h1>
              <motion.div 
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed inset-0 pointer-events-none z-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)]" />

      {/* Navbar */}
      <nav className="fixed top-0 w-full z-40 bg-gradient-to-b from-black/80 to-transparent backdrop-blur-sm transition-all duration-300">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <h1 className="text-2xl font-black text-[#e50914] tracking-tighter cursor-pointer" onClick={() => { setActiveTab('home'); setSearchQuery(''); }}>CINEFLIX</h1>
            <div className="hidden md:flex gap-6 text-sm font-medium">
              {['Home', 'Séries', 'Filmes', 'Minha Lista'].map((item) => (
                <button 
                  key={item} 
                  onClick={() => setActiveTab(item.toLowerCase().replace(' ', ''))}
                  className={cn("hover:text-gray-300 transition-colors", activeTab === item.toLowerCase().replace(' ', '') ? "text-white" : "text-gray-400")}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#e50914]" />
              <input 
                type="text" 
                placeholder="Busca..." 
                className="bg-black/40 border border-white/10 rounded-full py-1.5 pl-10 pr-4 text-sm w-32 md:w-64 focus:w-48 md:focus:w-80 transition-all outline-none focus:border-[#e50914]"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
            <button 
              onClick={() => { localStorage.removeItem('user'); setUser(null); }}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="pb-20">
        {searchQuery ? (
          <div className="pt-24 px-8">
            <h2 className="text-2xl font-bold mb-6">Resultados para: {searchQuery}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {searchResults.map((movie) => (
                <MovieCard key={movie.id} movie={movie} onClick={() => openMovie(movie)} />
              ))}
            </div>
          </div>
        ) : activeTab === 'minhalista' ? (
          <div className="pt-24 px-8 min-h-[50vh]">
            <h2 className="text-2xl font-bold mb-6">Minha Lista</h2>
            {myList.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {myList.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} onClick={() => openMovie(movie)} />
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Sua lista está vazia.</p>
            )}
          </div>
        ) : (
          <>
            {/* Hero Section */}
            {featured && (
              <section className="relative h-[80vh] md:h-[90vh] w-full">
                <div className="absolute inset-0">
                  <img 
                    src={IMAGES.backdrop(featured.backdrop_path)} 
                    className="w-full h-full object-cover"
                    alt={featured.title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-black/40 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
                </div>
                
                <div className="relative z-10 h-full flex flex-col justify-end pb-20 px-4 md:px-12 max-w-3xl">
                  <motion.h1 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-4xl md:text-7xl font-black mb-4 tracking-tighter"
                  >
                    {featured.title || featured.name}
                  </motion.h1>
                  <motion.p 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-gray-300 text-sm md:text-lg mb-8 line-clamp-3"
                  >
                    {featured.overview}
                  </motion.p>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => openMovie(featured)}
                      className="bg-white text-black px-8 py-3 rounded-md font-bold flex items-center gap-2 hover:bg-gray-200 transition-colors"
                    >
                      <Play className="fill-black w-5 h-5" /> Assistir Agora
                    </button>
                    <button 
                      onClick={() => openMovie(featured)}
                      className="bg-gray-500/50 text-white px-8 py-3 rounded-md font-bold flex items-center gap-2 hover:bg-gray-500/70 transition-colors backdrop-blur-md"
                    >
                      <Info className="w-5 h-5" /> Mais Informações
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Movie Sections */}
            <div className="-mt-32 relative z-20 space-y-12 pl-4 md:pl-12 overflow-hidden">
              {sections.map((section, idx) => (
                <div key={idx} className="space-y-4">
                  <h2 className="text-xl md:text-2xl font-bold">{section.title}</h2>
                  <div className="flex gap-4 overflow-x-auto pb-8 pr-12 scrollbar-hide no-scrollbar scroll-smooth">
                    {section.movies.map((movie) => (
                      <MovieCard key={movie.id} movie={movie} onClick={() => openMovie(movie)} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {/* DETALHES MODAL - ESTILO IMAGEM SOLICITADA */}
      <AnimatePresence>
        {selectedMovie && !showPlayer && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black flex items-center justify-center"
          >
            {/* Background Image with Overlay */}
            <div className="absolute inset-0 z-0">
              <img 
                src={IMAGES.backdrop(selectedMovie.backdrop_path)} 
                className="w-full h-full object-cover"
                alt="bg"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/60 to-transparent" />
              <div className="absolute inset-0 bg-black/30" />
            </div>

            {/* Header Buttons */}
            <div className="absolute top-6 left-6 right-6 flex justify-between z-20">
              <button 
                onClick={() => setSelectedMovie(null)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <ChevronLeft className="w-8 h-8" />
              </button>
              <div className="flex gap-3">
                <button 
                  onClick={() => toggleMyList(selectedMovie)}
                  className="bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-6 py-2 flex items-center gap-2 font-medium"
                >
                  {myList.find(m => m.id === selectedMovie.id) ? (
                    <><Check className="w-5 h-5 text-green-500" /> Na Lista</>
                  ) : (
                    <><Plus className="w-5 h-5" /> Minha Lista</>
                  )}
                </button>
                <button className="p-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full">
                  <Share2 className="w-6 h-6 rotate-12" />
                </button>
              </div>
            </div>

            {/* Movie Info (Estilo Mobile da Imagem) */}
            <div className="relative z-10 w-full max-w-4xl px-6 flex flex-col justify-end pb-12 h-full">
              {showTrailerInDetails && trailerKey && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 z-50 bg-black flex flex-col"
                >
                  <div className="flex-1 w-full bg-black relative overflow-hidden">
                    {/* 
                      ESTRATÉGIA PARA OCULTAR LOGO E INFO DO YOUTUBE:
                      1. Parâmetros da URL:
                         - modestbranding=1: Tenta remover o logo (limitado em embeds).
                         - controls=0: Remove todos os controles nativos (mais radical, mas limpa tudo).
                         - rel=0: Não mostra vídeos relacionados.
                         - showinfo=0: (Depreciado, mas mantido para compatibilidade).
                         - iv_load_policy=3: Remove anotações.
                      2. CSS Overlay:
                         - Usamos uma máscara física (divs) sobre as áreas onde o logo e o título aparecem.
                    */}
                    <div className="absolute inset-0 z-10 pointer-events-none">
                      {/* Máscara Superior (Título) */}
                      <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-black via-black/40 to-transparent" />
                      {/* Máscara Inferior (Logo YouTube e Barra) */}
                      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black via-black/40 to-transparent" />
                      {/* Bloqueador de Clique no Logo (Canto Inferior Direito) */}
                      <div className="absolute bottom-0 right-0 w-32 h-16 bg-black/10 backdrop-blur-[2px] pointer-events-auto cursor-default" />
                    </div>
                    
                    <iframe
                      className="w-full h-[110%] -mt-[5%] border-none pointer-events-auto"
                      src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&controls=1&modestbranding=1&rel=0&showinfo=0&iv_load_policy=3&disablekb=1&fs=0`}
                      allow="autoplay; encrypted-media; fullscreen"
                      title="Trailer"
                    />
                    
                    {/* Botão de Fechar Trailer Flutuante e Limpo */}
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowTrailerInDetails(false);
                      }}
                      className="absolute top-4 right-4 z-[60] bg-black/60 backdrop-blur-md p-3 rounded-full border border-white/20 hover:bg-red-600 transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </motion.div>
              )}

              <div className="flex gap-2 mb-4">
                <span className="bg-white/10 backdrop-blur-md border border-white/20 px-3 py-1 rounded text-[10px] uppercase font-bold tracking-widest">
                  {selectedMovie.media_type === 'tv' ? 'Série' : 'Filme'}
                </span>
                <span className="bg-white/10 backdrop-blur-md border border-white/20 px-3 py-1 rounded text-[10px] uppercase font-bold tracking-widest">
                  Dublado
                </span>
                {trailerKey && !showTrailerInDetails && (
                   <span className="bg-red-600/20 border border-red-600/40 px-3 py-1 rounded text-[10px] uppercase font-bold tracking-widest text-red-500 animate-pulse">
                     Trailer Disponível
                   </span>
                )}
              </div>

              <h2 className="text-4xl md:text-6xl font-black mb-2 leading-tight">
                {selectedMovie.title || selectedMovie.name}
              </h2>

              <div className="flex items-center gap-1 text-gray-400 text-sm md:text-base mb-6 max-w-xl line-clamp-2">
                <p>{selectedMovie.overview}</p>
                <button className="text-gray-300 font-bold ml-1 whitespace-nowrap">Ver mais</button>
              </div>

              <div className="space-y-6">
                <p className="text-sm font-medium text-gray-300">
                  Status de produção: <span className="text-white">{selectedMovie.status || 'Finalizado'}</span>
                </p>

                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-red-600 fill-red-600" />
                    <span className="text-red-600 font-black text-xl">{(selectedMovie.vote_average || 0).toFixed(1)}</span>
                  </div>
                  <span className="text-lg font-medium text-gray-300">
                    {new Date(selectedMovie.release_date || selectedMovie.first_air_date || Date.now()).getFullYear()}
                  </span>
                  <div className="flex gap-2">
                    {selectedMovie.genres?.slice(0, 2).map(g => (
                      <span key={g.id} className="border border-red-600/50 px-3 py-1 rounded text-red-600 text-xs font-bold bg-red-600/10">
                        {g.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button 
                    onClick={() => setShowPlayer(true)}
                    className="flex-1 bg-[#e50914] text-white py-4 rounded-xl flex items-center justify-center gap-3 text-lg font-black transition-all active:scale-95 shadow-[0_10px_30px_rgba(229,9,20,0.3)] hover:bg-[#ff0f1a]"
                  >
                    <PlayCircle className="w-8 h-8 fill-white/20" /> Assistir Filme
                  </button>
                  
                  {trailerKey && (
                    <button 
                      onClick={() => {
                        setShowTrailerInDetails(true);
                        setShowPlayer(false);
                      }}
                      className="sm:flex-none bg-white/10 backdrop-blur-md border border-white/20 text-white px-8 py-4 rounded-xl flex items-center justify-center gap-3 text-lg font-bold transition-all hover:bg-white/20"
                    >
                      Ver Trailer
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Trailer Section (Optional - Bottom) */}
            <div className="absolute bottom-6 right-6 flex items-center gap-4 md:flex hidden">
               <span className="text-xs uppercase font-bold text-gray-400 tracking-tighter">Avaliações</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PLAYER MODAL */}
      <AnimatePresence>
        {showPlayer && selectedMovie && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black flex flex-col"
          >
            <div className="p-4 flex items-center justify-between bg-black/50 backdrop-blur-md">
              <h3 className="font-bold truncate max-w-[70%]">{selectedMovie.title || selectedMovie.name}</h3>
              <button 
                onClick={() => setShowPlayer(false)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="flex-1 w-full bg-black relative">
              <iframe 
                src={getPlayerUrl()}
                className="w-full h-full border-none"
                allowFullScreen
                allow="autoplay; encrypted-media; picture-in-picture"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-black/80 backdrop-blur-xl border-t border-white/5 px-6 py-4 flex justify-between z-40">
        <button onClick={() => setActiveTab('home')} className={cn("p-2", activeTab === 'home' ? "text-[#e50914]" : "text-gray-500")}>
          <Home className="w-6 h-6" />
        </button>
        <button onClick={() => setActiveTab('filmes')} className={cn("p-2", activeTab === 'filmes' ? "text-[#e50914]" : "text-gray-500")}>
          <Film className="w-6 h-6" />
        </button>
        <button onClick={() => setActiveTab('series')} className={cn("p-2", activeTab === 'series' ? "text-[#e50914]" : "text-gray-500")}>
          <Tv className="w-6 h-6" />
        </button>
        <button onClick={() => setActiveTab('minhalista')} className={cn("p-2", activeTab === 'minhalista' ? "text-[#e50914]" : "text-gray-500")}>
          <Heart className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

const MovieCard = ({ movie, onClick }: { movie: Movie, onClick: () => void }) => {
  return (
    <motion.div 
      whileHover={{ scale: 1.05, y: -5 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="flex-shrink-0 w-[140px] md:w-[200px] group cursor-pointer"
    >
      <div className="relative aspect-[2/3] rounded-lg overflow-hidden border border-white/5 shadow-2xl">
        <img 
          src={IMAGES.poster(movie.poster_path)} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
          alt={movie.title}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
          <p className="text-xs font-bold truncate">{movie.title || movie.name}</p>
          <div className="flex items-center gap-1 mt-1">
            <Star className="w-3 h-3 text-[#e50914] fill-[#e50914]" />
            <span className="text-[10px] font-bold">{(movie.vote_average || 0).toFixed(1)}</span>
          </div>
        </div>
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="bg-[#e50914] text-[8px] font-black px-1.5 py-0.5 rounded shadow-lg uppercase">HD</div>
        </div>
      </div>
    </motion.div>
  );
};

export default App;
