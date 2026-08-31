import React from 'react';
import SublyCharacter from './SublyCharacter';

/**
 * CharacterScene — Wrapper that maintains backward compatibility with pages
 * that imported CharacterScene. Now delegates to the SVG-based SublyCharacter.
 */
export default function CharacterScene({ emotion = 'idle' }) {
 return (
 <div className="w-full h-full flex items-center justify-center">
 <SublyCharacter emotion={emotion} />
 </div>
 );
}
