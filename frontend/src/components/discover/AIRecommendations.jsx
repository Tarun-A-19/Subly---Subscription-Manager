import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Sparkles, ThumbsUp, ThumbsDown, Check, Play, Info, Star } from 'lucide-react';
import api from '../../api/axios';
import Button from '../ui/Button';
import Skeleton from '../ui/Skeleton';
import toast from 'react-hot-toast';

const GENRES = [
 { id: 28, name: 'Action' },
 { id: 35, name: 'Comedy' },
 { id: 18, name: 'Drama' },
 { id: 14, name: 'Fantasy' },
 { id: 27, name: 'Horror' },
 { id: 878, name: 'Sci-Fi' },
 { id: 53, name: 'Thriller' }
];

export default function AIRecommendations({ platforms = [], onShowTrailer }) {
 // Use localStorage for genre onboarding state for simplicity
 const [onboarded, setOnboarded] = useState(() => localStorage.getItem('subly_genres') !== null);
 const [selectedGenres, setSelectedGenres] = useState(() => {
 try { return JSON.parse(localStorage.getItem('subly_genres')) || []; }
 catch { return []; }
 });

 const { data, isLoading } = useQuery({
 queryKey: ['discover', 'recommendations', selectedGenres],
 queryFn: async () => {
 const { data } = await api.post('/discover/recommendations', {
 genres: selectedGenres,
 provider_ids: platforms.map(p => p.provider_id)
 });
 return data;
 },
 enabled: onboarded && platforms.length > 0
 });

 const feedbackMutation = useMutation({
 mutationFn: (feedback) => api.post('/discover/feedback', feedback),
 onSuccess: () => {
 toast.success("Thanks for the feedback! We'll tune your recommendations.", { icon: '🤖' });
 }
 });

 const saveOnboarding = () => {
 if (selectedGenres.length === 0) {
 toast.error("Please select at least one genre.");
 return;
 }
 localStorage.setItem('subly_genres', JSON.stringify(selectedGenres));
 setOnboarded(true);
 };

 const toggleGenre = (id) => {
 if (selectedGenres.includes(id)) {
 setSelectedGenres(selectedGenres.filter(g => g !== id));
 } else {
 setSelectedGenres([...selectedGenres, id]);
 }
 };

 const handleFeedback = (tmdbId, rating) => {
 feedbackMutation.mutate({ tmdb_id: tmdbId, rating });
 };

 if (!onboarded) {
 return (
 <div className="bg-surface border rounded-[2rem] p-8 max-w-2xl mx-auto shadow-xl" style={{ borderColor: 'var(--color-border-subtle)' }}>
 <div className="flex items-center gap-3 mb-6">
 <div className="p-3 bg-brand/10 rounded-2xl text-brand">
 <Sparkles size={24} />
 </div>
 <div>
 <h3 className="text-2xl font-heading font-extrabold text-primary">AI Recommendations</h3>
 <p className="text-secondary text-sm">Tell us what you like, and we'll find hidden gems on your platforms.</p>
 </div>
 </div>
 
 <h4 className="font-semibold text-slate-700 mb-3">What are your favorite genres?</h4>
 <div className="flex flex-wrap gap-2 mb-8">
 {GENRES.map(g => (
 <button
 key={g.id}
 onClick={() => toggleGenre(g.id)}
 className={`px-4 py-2 rounded-full text-sm font-bold transition-colors border ${
 selectedGenres.includes(g.id) 
 ? 'bg-brand text-white border-brand shadow-lg' 
 : 'bg-surface text-secondary border-subtle hover:border-brand/50 hover:bg-brand/5'
 }`}
 >
 {g.name}
 {selectedGenres.includes(g.id) && <Check size={14} className="inline ml-2" />}
 </button>
 ))}
 </div>
 
 <Button onClick={saveOnboarding} size="lg" className="w-full">
 Generate My Watchlist
 </Button>
 </div>
 );
 }

 return (
 <div>
 <div className="mb-4 mt-8 flex justify-between items-end">
 <div>
 <h2 className="text-2xl font-bold flex items-center gap-2 text-primary">
 <span className="w-1 h-6 bg-brand rounded-full"></span>
 For You <Sparkles size={20} className="text-brand animate-pulse" />
 </h2>
 <p className="text-secondary text-sm mt-1">Personalized picks across your active subscriptions</p>
 </div>
 <button onClick={() => setOnboarded(false)} className="text-sm font-semibold text-brand hover:underline">
 Retune AI
 </button>
 </div>

 {isLoading ? (
 <div className="flex overflow-x-auto gap-4 pb-6 hide-scrollbar snap-x">
 {[1,2,3,4,5].map(i => (
 <div key={i} className="min-w-[160px] md:min-w-[200px] snap-start">
 <Skeleton className="aspect-[2/3] rounded-lg" />
 </div>
 ))}
 </div>
 ) : (
 <div className="flex overflow-x-auto gap-4 pb-6 hide-scrollbar snap-x group/list">
 {data?.results?.map((item) => (
 <div key={item.id} className="min-w-[160px] md:min-w-[200px] bg-surface rounded-lg overflow-hidden flex flex-col snap-start relative shadow-lg border hover:border-brand/30 transition-colors">
 <div className="relative aspect-[2/3] w-full bg-black cursor-pointer overflow-hidden group/img" onClick={() => onShowTrailer(item)}>
 {item.poster_path ? (
 <img src={`https://image.tmdb.org/t/p/w500${item.poster_path}`} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-105" />
 ) : (
 <div className="w-full h-full flex items-center justify-center text-secondary text-xs">No Image</div>
 )}
 
 {/* Watch options button overlay */}
 <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
 <Play className="w-12 h-12 text-white/80" />
 </div>
 </div>

 <div className="p-3 flex flex-col flex-1 gap-2">
 <div className="flex items-center gap-1 text-sm mt-1 text-secondary">
 <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
 <span className="font-semibold">{item.vote_average?.toFixed(1)}</span>
 </div>
 
 <h3 className="font-bold text-primary line-clamp-1 text-sm md:text-base cursor-pointer hover:underline" onClick={() => onShowTrailer(item)}>
 {item.title}
 </h3>
 
 <div className="flex-1"></div>

 <div className="flex items-center justify-between mt-2 pt-2 border-t border-subtle">
 <button 
 onClick={() => handleFeedback(item.id, -1)}
 className="p-1.5 hover:bg-red-50 text-muted hover:text-red-500 rounded-full transition-colors tooltip-target"
 title="Not interested"
 >
 <ThumbsDown size={16} />
 </button>
 <button 
 onClick={() => handleFeedback(item.id, 1)}
 className="p-1.5 hover:bg-emerald-50 text-muted hover:text-emerald-500 rounded-full transition-colors tooltip-target"
 title="Like this"
 >
 <ThumbsUp size={16} />
 </button>
 </div>
 </div>
 </div>
 ))}
 {data?.results?.length === 0 && (
 <div className="text-center py-12 w-full text-secondary">
 No matches found. Try selecting more genres or tracking more subscriptions.
 </div>
 )}
 </div>
 )}
 </div>
 );
}
