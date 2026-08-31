"use client"

import { useEffect, useRef, useCallback } from "react"

class Particle {
 constructor() {
 this.pos = { x: 0, y: 0 }
 this.vel = { x: 0, y: 0 }
 this.acc = { x: 0, y: 0 }
 this.target = { x: 0, y: 0 }

 this.closeEnoughTarget = 50
 this.maxSpeed = 4.0
 this.maxForce = 0.6
 this.particleSize = 10
 this.isKilled = false

 this.startColor = { r: 0, g: 0, b: 0 }
 this.targetColor = { r: 0, g: 0, b: 0 }
 this.colorWeight = 0
 this.colorBlendRate = 0.025
 }

 move() {
 let proximityMult = 1
 const dx = this.pos.x - this.target.x
 const dy = this.pos.y - this.target.y
 const distance = Math.sqrt(dx * dx + dy * dy)

 if (distance < this.closeEnoughTarget) {
 proximityMult = distance / this.closeEnoughTarget
 }

 // Steering force towards target
 const towardsTarget = {
 x: this.target.x - this.pos.x,
 y: this.target.y - this.pos.y,
 }

 const magnitude = Math.sqrt(towardsTarget.x * towardsTarget.x + towardsTarget.y * towardsTarget.y)
 if (magnitude > 0) {
 towardsTarget.x = (towardsTarget.x / magnitude) * this.maxSpeed * proximityMult
 towardsTarget.y = (towardsTarget.y / magnitude) * this.maxSpeed * proximityMult
 }

 const steer = {
 x: towardsTarget.x - this.vel.x,
 y: towardsTarget.y - this.vel.y,
 }

 const steerMagnitude = Math.sqrt(steer.x * steer.x + steer.y * steer.y)
 if (steerMagnitude > this.maxForce) {
 steer.x = (steer.x / steerMagnitude) * this.maxForce
 steer.y = (steer.y / steerMagnitude) * this.maxForce
 }

 this.acc.x += steer.x
 this.acc.y += steer.y

 // Apply acceleration
 this.vel.x += this.acc.x
 this.vel.y += this.acc.y

 // FRICTION / DAMPING — this is critical for crisp text
 this.vel.x *= 0.92
 this.vel.y *= 0.92

 this.pos.x += this.vel.x
 this.pos.y += this.vel.y
 this.acc.x = 0
 this.acc.y = 0
 }

 draw(ctx) {
 if (this.colorWeight < 1.0) {
 this.colorWeight = Math.min(this.colorWeight + this.colorBlendRate, 1.0)
 }

 const r = Math.round(this.startColor.r + (this.targetColor.r - this.startColor.r) * this.colorWeight)
 const g = Math.round(this.startColor.g + (this.targetColor.g - this.startColor.g) * this.colorWeight)
 const b = Math.round(this.startColor.b + (this.targetColor.b - this.startColor.b) * this.colorWeight)

 ctx.fillStyle = `rgb(${r}, ${g}, ${b})`
 ctx.fillRect(this.pos.x, this.pos.y, 2.5, 2.5)
 }

 kill(width, height) {
 if (!this.isKilled) {
 const angle = Math.random() * Math.PI * 2
 const dist = (width + height) / 2
 this.target.x = width / 2 + Math.cos(angle) * dist
 this.target.y = height / 2 + Math.sin(angle) * dist

 // Increase speed for dramatic exit
 this.maxSpeed = 8
 this.maxForce = 1.2

 this.startColor = {
 r: this.startColor.r + (this.targetColor.r - this.startColor.r) * this.colorWeight,
 g: this.startColor.g + (this.targetColor.g - this.startColor.g) * this.colorWeight,
 b: this.startColor.b + (this.targetColor.b - this.startColor.b) * this.colorWeight,
 }
 this.targetColor = { r: 0, g: 0, b: 0 }
 this.colorWeight = 0

 this.isKilled = true
 }
 }
}

const DEFAULT_WORDS = ["SUBSCRIPTIONS", "MADE SIMPLE", "BY", "SUBLY"]

export function ParticleTextEffect({ words = DEFAULT_WORDS, onComplete }) {
 const canvasRef = useRef(null)
 const animationRef = useRef()
 const particlesRef = useRef([])
 const frameCountRef = useRef(0)
 const wordIndexRef = useRef(0)
 const hasCompletedRef = useRef(false)

 const pixelSteps = 5

 const nextWord = useCallback((word, canvas) => {
 const offscreenCanvas = document.createElement("canvas")
 offscreenCanvas.width = canvas.width
 offscreenCanvas.height = canvas.height
 const offscreenCtx = offscreenCanvas.getContext("2d")

 offscreenCtx.fillStyle = "white"
 // Scale font size based on word length for readability
 let fontSize = 120
 if (word.length > 12) fontSize = 70
 else if (word.length > 8) fontSize = 90
 else if (word.length > 5) fontSize = 110

 offscreenCtx.font = `900 ${fontSize}px 'Sora', 'Inter', Arial, sans-serif`
 offscreenCtx.textAlign = "center"
 offscreenCtx.textBaseline = "middle"
 offscreenCtx.fillText(word, canvas.width / 2, canvas.height / 2)

 const imageData = offscreenCtx.getImageData(0, 0, canvas.width, canvas.height)
 const pixels = imageData.data

 // Color palette — red hues, white for final "SUBLY"
 const colorPalette = [
 { r: 229, g: 9, b: 20 }, // Brand red
 { r: 255, g: 75, b: 75 }, // Light red
 { r: 220, g: 30, b: 40 }, // Crimson
 { r: 255, g: 50, b: 50 }, // Vivid red
 ]
 const newColor = word === "SUBLY"
 ? { r: 255, g: 255, b: 255 }
 : colorPalette[wordIndexRef.current % colorPalette.length]

 const particles = particlesRef.current
 let particleIndex = 0

 // Collect valid pixel coordinates
 const coords = []
 for (let i = 0; i < pixels.length; i += pixelSteps * 4) {
 if (pixels[i + 3] > 0) {
 const pxIndex = i / 4
 coords.push({
 x: pxIndex % canvas.width,
 y: Math.floor(pxIndex / canvas.width),
 })
 }
 }

 // Shuffle for organic feel
 for (let i = coords.length - 1; i > 0; i--) {
 const j = Math.floor(Math.random() * (i + 1))
 ;[coords[i], coords[j]] = [coords[j], coords[i]]
 }

 for (const coord of coords) {
 let particle

 if (particleIndex < particles.length) {
 particle = particles[particleIndex]
 particle.isKilled = false
 // Reset physics for snappy transitions
 particle.maxSpeed = Math.random() * 4 + 5
 particle.maxForce = 0.5 + Math.random() * 0.3
 particleIndex++
 } else {
 particle = new Particle()

 // Spawn from random edges
 const edge = Math.floor(Math.random() * 4)
 if (edge === 0) { particle.pos.x = Math.random() * canvas.width; particle.pos.y = -20 }
 else if (edge === 1) { particle.pos.x = canvas.width + 20; particle.pos.y = Math.random() * canvas.height }
 else if (edge === 2) { particle.pos.x = Math.random() * canvas.width; particle.pos.y = canvas.height + 20 }
 else { particle.pos.x = -20; particle.pos.y = Math.random() * canvas.height }

 particle.maxSpeed = Math.random() * 4 + 5
 particle.maxForce = 0.5 + Math.random() * 0.3
 particle.colorBlendRate = 0.02 + Math.random() * 0.03

 particles.push(particle)
 }

 // Color transition
 particle.startColor = {
 r: particle.startColor.r + (particle.targetColor.r - particle.startColor.r) * particle.colorWeight,
 g: particle.startColor.g + (particle.targetColor.g - particle.startColor.g) * particle.colorWeight,
 b: particle.startColor.b + (particle.targetColor.b - particle.startColor.b) * particle.colorWeight,
 }
 particle.targetColor = newColor
 particle.colorWeight = 0

 particle.target.x = coord.x
 particle.target.y = coord.y
 }

 // Kill excess particles
 for (let i = particleIndex; i < particles.length; i++) {
 particles[i].kill(canvas.width, canvas.height)
 }
 }, [])

 useEffect(() => {
 const canvas = canvasRef.current
 if (!canvas) return

 // Higher resolution canvas for crisp text
 canvas.width = 1200
 canvas.height = 500

 nextWord(words[0], canvas)

 // Timing: faster animation for better UX
 // Word 0 gets extra settle time, rest are quicker
 const wordDurations = words.map((_, i) => {
 if (i === 0) return 180 // 3s for first word to settle
 if (i === words.length - 1) return 200 // 3.3s for final "SUBLY" to linger
 return 140 // 2.3s for middle words
 })

 let cumulativeFrames = 0
 const wordChangeFrames = []
 for (let i = 0; i < words.length; i++) {
 cumulativeFrames += wordDurations[i]
 wordChangeFrames.push(cumulativeFrames)
 }

 const animate = () => {
 const ctx = canvas.getContext("2d")
 const particles = particlesRef.current

 // Clear with slight trail for motion blur — higher opacity = less trail = crisper
 ctx.fillStyle = "rgba(5, 5, 5, 0.35)"
 ctx.fillRect(0, 0, canvas.width, canvas.height)

 // Update and draw particles
 for (let i = particles.length - 1; i >= 0; i--) {
 const particle = particles[i]
 particle.move()
 particle.draw(ctx)

 if (particle.isKilled) {
 if (
 particle.pos.x < -50 ||
 particle.pos.x > canvas.width + 50 ||
 particle.pos.y < -50 ||
 particle.pos.y > canvas.height + 50
 ) {
 particles.splice(i, 1)
 }
 }
 }

 frameCountRef.current++
 const currentFrame = frameCountRef.current

 // Check if we should advance to next word
 const currentWordIdx = wordIndexRef.current
 if (currentWordIdx < words.length - 1) {
 const changeAt = wordChangeFrames[currentWordIdx]
 if (currentFrame >= changeAt) {
 wordIndexRef.current = currentWordIdx + 1
 nextWord(words[currentWordIdx + 1], canvas)
 }
 } else if (!hasCompletedRef.current) {
 // We're on the last word — wait for it to settle, then complete
 const finalChangeAt = wordChangeFrames[words.length - 1]
 if (currentFrame >= finalChangeAt) {
 hasCompletedRef.current = true
 particles.forEach((p) => p.kill(canvas.width, canvas.height))

 setTimeout(() => {
 if (onComplete) onComplete()
 }, 600)
 }
 }

 animationRef.current = requestAnimationFrame(animate)
 }

 animate()

 return () => {
 if (animationRef.current) {
 cancelAnimationFrame(animationRef.current)
 }
 }
 }, [words, nextWord, onComplete])

 return (
 <div className="flex items-center justify-center w-full h-full">
 <canvas
 ref={canvasRef}
 style={{ width: "100%", height: "100%", objectFit: "contain" }}
 />
 </div>
 )
}
