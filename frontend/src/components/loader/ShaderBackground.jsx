import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export function ShaderBackground() {
 const containerRef = useRef(null)

 useEffect(() => {
 if (!containerRef.current) return
 const container = containerRef.current

 const vertexShader = `
 void main() {
 gl_Position = vec4(position, 1.0);
 }
 `

 /* GLSL fragment shader — colorful animated concentric rings
 with RGB color separation creating aurora-like effect */
 const fragmentShader = `
 #define TWO_PI 6.2831853072
 #define PI 3.14159265359

 precision highp float;
 uniform vec2 resolution;
 uniform float time;

 void main(void) {
 vec2 uv = (gl_FragCoord.xy * 2.0 - resolution.xy) / min(resolution.x, resolution.y);
 float t = time * 0.04;
 float lineWidth = 0.0025;

 vec3 color = vec3(0.0);

 /* Three RGB channels with offset timing — creates color separation */
 for(int j = 0; j < 3; j++){
 for(int i = 0; i < 6; i++){
 float offset = t - 0.012 * float(j) + float(i) * 0.012;
 float dist = length(uv);
 float wave = mod(uv.x + uv.y, 0.18);
 color[j] += lineWidth * float(i * i) /
 abs(fract(offset) * 5.5 - dist + wave);
 }
 }

 /* Vignette */
 float vig = smoothstep(1.8, 0.3, length(uv));
 color *= vig;

 /* Subtle dark background tint */
 color = mix(vec3(0.03, 0.02, 0.08), color, 0.9);

 gl_FragColor = vec4(color, 1.0);
 }
 `

 const camera = new THREE.Camera()
 camera.position.z = 1

 const scene = new THREE.Scene()
 const geometry = new THREE.PlaneGeometry(2, 2)

 const uniforms = {
 time: { type: 'f', value: 1.0 },
 resolution: { type: 'v2', value: new THREE.Vector2() },
 }

 const material = new THREE.ShaderMaterial({
 uniforms,
 vertexShader,
 fragmentShader,
 })

 const mesh = new THREE.Mesh(geometry, material)
 scene.add(mesh)

 const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
 renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
 container.appendChild(renderer.domElement)

 const onResize = () => {
 const w = container.clientWidth
 const h = container.clientHeight
 renderer.setSize(w, h)
 uniforms.resolution.value.x = renderer.domElement.width
 uniforms.resolution.value.y = renderer.domElement.height
 }
 onResize()
 window.addEventListener('resize', onResize, false)

 let animId
 const animate = () => {
 animId = requestAnimationFrame(animate)
 uniforms.time.value += 0.05
 renderer.render(scene, camera)
 }

 animate()

 return () => {
 window.removeEventListener('resize', onResize)
 cancelAnimationFrame(animId)
 if (container && renderer.domElement.parentNode === container) {
 container.removeChild(renderer.domElement)
 }
 renderer.dispose()
 geometry.dispose()
 material.dispose()
 }
 }, [])

 return (
 <div
 ref={containerRef}
 style={{
 position: 'absolute',
 inset: 0,
 width: '100%',
 height: '100%',
 zIndex: 0,
 }}
 />
 )
}
