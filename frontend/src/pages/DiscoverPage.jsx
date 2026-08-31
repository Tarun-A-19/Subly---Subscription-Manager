import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Play, X, Compass, Plus, Star, Info, Sparkles } from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import api from '../api/axios';
import AIRecommendations from '../components/discover/AIRecommendations';

export default function DiscoverPage() {
  const [activeTab, setActiveTab] = useState(null);
  const [contentType, setContentType] = useState('movie'); // 'movie' or 'tv'
  const [selectedItem, setSelectedItem] = useState(null);
  
  // Fetch user platforms
  const { data: platformsData, isLoading: isLoadingPlatforms } = useQuery({
    queryKey: ['discover', 'platforms'],
    queryFn: async () => {
      const { data } = await api.get('/discover/platforms');
      return data.platforms;
    },
    onSuccess: (platforms) => {
      if (platforms?.length > 0 && !activeTab) {
        setActiveTab('for-you');
      }
    }
  });

  // Fetch trending content
  const { data: trendingData, isLoading: isLoadingTrending } = useQuery({
    queryKey: ['discover', 'trending', activeTab, contentType],
    queryFn: async () => {
      if (!activeTab) return null;
      const { data } = await api.get(`/discover/trending/${activeTab}?content_type=${contentType}`);
      return data;
    },
    enabled: !!activeTab
  });

  // Fetch item details (for trailer)
  const { data: detailsData, isLoading: isLoadingDetails } = useQuery({
    queryKey: ['discover', 'details', selectedItem?.id],
    queryFn: async () => {
      if (!selectedItem) return null;
      const { data } = await api.get(`/discover/details/${contentType}/${selectedItem.id}`);
      return data;
    },
    enabled: !!selectedItem
  });

  if (!isLoadingPlatforms && (!platformsData || platformsData.length === 0)) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="mb-8">
          <h1 className="text-3xl md:text-5xl font-heading font-extrabold text-text-1 tracking-tighter mb-2">Discover</h1>
          <p className="text-text-3 font-semibold uppercase tracking-widest text-xs md:text-sm">Find what to watch</p>
        </div>
        <div className="text-center py-20 rounded-[2rem] border-dashed border-2 border-bg-border glass-card">
          <Compass className="w-16 h-16 mx-auto mb-4 text-text-3 opacity-50" />
          <h3 className="text-2xl font-heading font-bold text-text-1 mb-2">No entertainment platforms found</h3>
          <p className="text-text-3 font-semibold mb-6">Add subscriptions like Netflix, Prime, or Disney+ to see trending content.</p>
        </div>
      </div>
    );
  }

  if (trendingData?.error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="mb-8">
          <h1 className="text-3xl md:text-5xl font-heading font-extrabold text-text-1 tracking-tighter mb-2">Discover</h1>
          <p className="text-text-3 font-semibold uppercase tracking-widest text-xs md:text-sm">Find what to watch</p>
        </div>
        <div className="text-center py-20 rounded-[2rem] border border-red/30 bg-red-glow text-red">
          <h3 className="text-2xl font-heading font-bold mb-2">API Keys Missing</h3>
          <p className="font-semibold mb-6">Please add TMDB_API_KEY to your backend .env file to enable the Discover feature.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl md:text-5xl font-heading font-extrabold text-text-1 tracking-tighter mb-2">Discover</h1>
          <p className="text-text-3 font-semibold uppercase tracking-widest text-xs md:text-sm">Trending on your platforms</p>
        </div>
        
        {/* Toggle Movie/TV */}
        <div className="flex bg-bg-raised p-1 rounded-full border border-bg-border">
          <button 
            className={`px-5 py-2 rounded-full text-sm font-bold transition-colors ${contentType === 'movie' ? 'bg-brand text-bg-base shadow-lg shadow-brand/20' : 'text-text-3 hover:text-text-1'}`}
            onClick={() => setContentType('movie')}
          >
            Movies
          </button>
          <button 
            className={`px-5 py-2 rounded-full text-sm font-bold transition-colors ${contentType === 'tv' ? 'bg-brand text-bg-base shadow-lg shadow-brand/20' : 'text-text-3 hover:text-text-1'}`}
            onClick={() => setContentType('tv')}
          >
            TV Shows
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-4 mb-6 hide-scrollbar">
        <button
          onClick={() => setActiveTab('for-you')}
          className={`px-5 py-2.5 rounded-full whitespace-nowrap font-bold text-sm transition-all border flex items-center gap-2 ${
            activeTab === 'for-you'
              ? 'bg-brand text-bg-base border-brand shadow-[0_0_20px_rgba(20,184,166,0.3)]' 
              : 'glass-card border-bg-border text-text-3 hover:text-text-1'
          }`}
        >
          <Sparkles size={16} /> For You
        </button>
        {platformsData?.map((platform) => (
          <button
            key={platform.provider_id}
            onClick={() => setActiveTab(platform.provider_id)}
            className={`px-5 py-2.5 rounded-full whitespace-nowrap font-bold text-sm transition-all border ${
              activeTab === platform.provider_id 
                ? 'bg-purple-glow border-purple/50 text-purple shadow-[0_0_20px_rgba(168,85,247,0.2)]' 
                : 'glass-card border-bg-border text-text-3 hover:text-text-1 hover:border-text-3'
            }`}
          >
            {platform.name}
          </button>
        ))}
      </div>

      {activeTab === 'for-you' ? (
        <AIRecommendations platforms={platformsData} onShowTrailer={setSelectedItem} />
      ) : (
        <>
          {/* IMDb Style Header */}
          <div className="mb-6 mt-8">
            <h2 className="text-2xl font-heading font-extrabold flex items-center gap-2 text-text-1 tracking-tight">
              <span className="w-1.5 h-7 bg-brand rounded-full shadow-[0_0_10px_rgba(20,184,166,0.4)]"></span>
              Top picks <span className="text-text-3 font-normal ml-2 hover:text-brand cursor-pointer transition-colors">&gt;</span>
            </h2>
            <p className="text-text-3 font-semibold text-sm mt-2 ml-3.5">TV shows and movies just for you</p>
          </div>

          {/* Horizontal Scroll List */}
          {isLoadingTrending ? (
            <div className="flex overflow-x-auto gap-4 pb-6 hide-scrollbar snap-x">
              {[1,2,3,4,5,6,7].map(i => (
                <div key={i} className="min-w-[160px] md:min-w-[200px] snap-start">
                  <Skeleton className="aspect-[2/3] rounded-2xl bg-bg-raised border border-bg-border" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex overflow-x-auto gap-5 pb-6 hide-scrollbar snap-x relative group/list">
              {trendingData?.results?.map((item) => (
                <div 
                  key={item.id} 
                  className="min-w-[160px] md:min-w-[200px] bg-bg-raised/40 rounded-2xl overflow-hidden flex flex-col snap-start relative shadow-lg border border-bg-border hover:border-brand/40 transition-colors"
                >
                  
                  {/* Plus icon on poster (Bookmark) */}
                  <div className="absolute top-0 left-0 bg-black/50 hover:bg-black/80 p-2 backdrop-blur-md z-10 cursor-pointer transition-colors rounded-br-xl">
                    <Plus className="w-5 h-5 text-white" />
                  </div>

                  {/* Poster */}
                  <div 
                    className="relative aspect-[2/3] w-full bg-bg-raised cursor-pointer overflow-hidden group/img" 
                    onClick={() => setSelectedItem(item)}
                  >
                    {item.poster_path ? (
                      <img 
                        src={`https://image.tmdb.org/t/p/w500${item.poster_path}`} 
                        alt={item.title || item.name} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-text-3 text-xs font-semibold">No Image</div>
                    )}
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/img:opacity-100 transition-opacity" />
                  </div>

                  {/* Info section */}
                  <div className="p-4 flex flex-col flex-1 gap-2">
                    
                    {/* Rating row */}
                    <div className="flex items-center gap-4 text-sm mt-1">
                      <div className="flex items-center gap-1.5 text-text-3">
                        <Star className="w-4 h-4 text-amber fill-amber" />
                        <span className="font-bold text-text-1">{item.vote_average?.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center text-text-3 cursor-pointer hover:bg-bg-raised p-1.5 -m-1.5 rounded transition-colors group/rate">
                        <Star className="w-4 h-4 group-hover/rate:fill-brand/20 group-hover/rate:text-brand" />
                      </div>
                    </div>
                    
                    {/* Title */}
                    <h3 
                      className="font-bold font-heading text-text-1 line-clamp-1 text-base cursor-pointer hover:text-brand transition-colors mt-1" 
                      onClick={() => setSelectedItem(item)}
                    >
                      {item.title || item.name}
                    </h3>
                    
                    <div className="flex-1"></div> {/* Spacer */}

                    {/* Watch options button */}
                    <button className="w-full bg-bg-raised hover:bg-bg-raised/80 text-text-1 font-bold py-2 rounded-full text-xs md:text-sm transition-colors mt-3">
                      Watch options
                    </button>

                    {/* Trailer & Info row */}
                    <div className="flex items-center justify-between mt-3 text-text-3">
                      <button 
                        className="flex items-center gap-1.5 hover:text-text-1 transition-colors text-xs md:text-sm font-semibold p-1.5 -m-1.5 rounded hover:bg-bg-raised"
                        onClick={() => setSelectedItem(item)}
                      >
                        <Play className="w-4 h-4 fill-current" /> Trailer
                      </button>
                      <button className="p-1.5 hover:bg-bg-raised rounded-full transition-colors -m-1.5 hover:text-text-1">
                        <Info className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Trailer Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
              onClick={() => setSelectedItem(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-4xl glass-card border-bg-border rounded-[2rem] shadow-2xl overflow-hidden flex flex-col"
              style={{ maxHeight: '90vh' }}
            >
              <button 
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/50 hover:bg-red-glow hover:border hover:border-red/30 text-white hover:text-red rounded-full flex items-center justify-center transition-all shadow-lg"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-full aspect-video bg-black relative border-b border-bg-border">
                {isLoadingDetails ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} className="w-10 h-10 border-2 border-brand border-t-transparent rounded-full" />
                  </div>
                ) : detailsData?.trailer_key ? (
                  <iframe 
                    width="100%" 
                    height="100%" 
                    src={`https://www.youtube.com/embed/${detailsData.trailer_key}?autoplay=1`} 
                    title="Trailer" 
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-bg-raised">
                    <Play className="w-12 h-12 text-text-3 opacity-20 mb-4" />
                    <p className="text-text-3 font-semibold">No trailer available</p>
                  </div>
                )}
              </div>

              <div className="p-6 md:p-8 overflow-y-auto">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <h2 className="text-2xl md:text-3xl font-heading font-extrabold text-text-1">
                    {selectedItem.title || selectedItem.name}
                  </h2>
                  <Badge variant="warning" className="text-xs px-2.5 py-1 font-bold">⭐ {selectedItem.vote_average?.toFixed(1)}</Badge>
                  <span className="text-text-3 font-mono font-bold bg-bg-raised px-2.5 py-1 rounded-md border border-bg-border text-xs">
                    {selectedItem.release_date?.substring(0,4) || selectedItem.first_air_date?.substring(0,4)}
                  </span>
                </div>
                <p className="text-text-3 leading-relaxed mb-6 font-semibold">{selectedItem.overview}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
