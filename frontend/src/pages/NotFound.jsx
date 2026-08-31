import React from 'react';
import { Link } from 'react-router-dom';
import CharacterScene from '../components/character/CharacterScene';
import Button from '../components/ui/Button';

export default function NotFound() {
 return (
 <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
 <div className="w-full max-w-xs h-56 md:h-72 mb-8 relative">
 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-brand/15 blur-[100px] rounded-full pointer-events-none" />
 <CharacterScene emotion="worried" />
 </div>
 <h1 className="text-6xl md:text-8xl font-heading font-extrabold text-primary tracking-tighter mb-4">404</h1>
 <h2 className="text-xl md:text-2xl font-heading font-bold text-primary mb-4">This subscription doesn't exist.</h2>
 <p className="text-secondary font-medium mb-8 max-w-md mx-auto">
 Unlike your Netflix, Spotify, Adobe, <span className="italic">AND</span> Hulu subscriptions. You should probably go check on those.
 </p>
 <Link to="/dashboard"><Button size="lg">Go back home →</Button></Link>
 </div>
 );
}
