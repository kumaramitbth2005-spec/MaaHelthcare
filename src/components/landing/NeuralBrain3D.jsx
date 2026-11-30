import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'

/**
 * Procedural 3D Glowing Neural Brain using Three.js.
 * Renders left/right cerebral hemispheres, glowing synaptic nodes,
 * animated neural connections, and ambient floating particles.
 */
export default function NeuralBrain3D({
  variant = 'hero',
  scrollProgress = 0,
  className = ''
}) {
  const mountRef = useRef(null)
  const progressRef = useRef(scrollProgress)

  useEffect(() => {
    progressRef.current = scrollProgress
  }, [scrollProgress])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    let width = container.clientWidth || 500
    let height = container.clientHeight || 500

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      })
    } catch {
      const fallback = document.createElement('div')
      fallback.className = 'neural-brain-fallback'
      fallback.setAttribute('aria-hidden', 'true')
      container.appendChild(fallback)
      return () => {
        if (fallback.parentNode === container) container.removeChild(fallback)
      }
    }

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
    camera.position.set(0, 0.1, variant === 'showcase' ? 6.6 : 6.9)

    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    // Create soft radial glow sprite texture
    const createGlowTexture = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 64
      canvas.height = 64
      const ctx = canvas.getContext('2d')
      const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
      grad.addColorStop(0.25, 'rgba(186, 230, 253, 0.85)')
      grad.addColorStop(0.6, 'rgba(56, 189, 248, 0.25)')
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 64, 64)
      const tex = new THREE.CanvasTexture(canvas)
      tex.needsUpdate = true
      return tex
    }

    const glowTexture = createGlowTexture()

    // Main brain group
    const brainGroup = new THREE.Group()
    scene.add(brainGroup)

    // Generate cortical hemisphere nodes
    const nodePositions = []
    const nodeColors = []
    const colorCyan = new THREE.Color('#22d3ee')
    const colorBlue = new THREE.Color('#3b82f6')
    const colorPurple = new THREE.Color('#a855f7')

    const totalNodes = variant === 'showcase' ? 520 : 420
    const halfNodes = Math.floor(totalNodes / 2)

    const sampleBrainPoint = (side) => {
      // Spherical sampling shaped into a cerebral hemisphere
      const u = Math.random()
      const v = Math.random()
      const theta = u * Math.PI * 2
      const phi = Math.acos(2 * v - 1)

      let x = Math.sin(phi) * Math.cos(theta)
      let y = Math.cos(phi)
      let z = Math.sin(phi) * Math.sin(theta)

      // Flatten medial wall where hemispheres meet
      x = Math.abs(x) * 0.92 + 0.08
      if (side < 0) x = -x

      // Elongate front-to-back (z) and shape temporal/frontal profile
      const radiusScale = 1.45 + 0.22 * Math.sin(phi * 3.0 + theta * 2.0)
      const gyri = 0.08 * Math.sin(x * 8.0) * Math.cos(y * 8.0) * Math.sin(z * 8.0)

      const px = x * (1.05 + gyri) * radiusScale * 0.88 + side * 0.14
      const py = (y * 0.88 + 0.12 * Math.cos(z * 1.4)) * radiusScale * 0.85
      const pz = z * 1.28 * radiusScale * 0.9

      return new THREE.Vector3(px, py, pz)
    }

    const vectors = []
    for (let i = 0; i < totalNodes; i++) {
      const side = i < halfNodes ? -1 : 1
      const vec = sampleBrainPoint(side)
      vectors.push(vec)
      nodePositions.push(vec.x, vec.y, vec.z)

      // Color gradient across front-to-back & height
      const t = (vec.z + 2.2) / 4.4
      const c = new THREE.Color()
      if (t < 0.5) {
        c.lerpColors(colorPurple, colorBlue, t * 2)
      } else {
        c.lerpColors(colorBlue, colorCyan, (t - 0.5) * 2)
      }
      nodeColors.push(c.r, c.g, c.b)
    }

    // Add inner brain stem / corpus callosum core nodes
    const coreCount = 70
    for (let i = 0; i < coreCount; i++) {
      const angle = Math.random() * Math.PI * 2
      const r = Math.random() * 0.75
      const y = (Math.random() - 0.65) * 1.3
      const vec = new THREE.Vector3(Math.cos(angle) * r * 0.6, y, Math.sin(angle) * r * 0.9)
      vectors.push(vec)
      nodePositions.push(vec.x, vec.y, vec.z)
      nodeColors.push(colorCyan.r, colorCyan.g, colorCyan.b)
    }

    const pointsGeom = new THREE.BufferGeometry()
    pointsGeom.setAttribute('position', new THREE.Float32BufferAttribute(nodePositions, 3))
    pointsGeom.setAttribute('color', new THREE.Float32BufferAttribute(nodeColors, 3))

    const pointsMat = new THREE.PointsMaterial({
      size: variant === 'showcase' ? 0.17 : 0.15,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })

    const brainPoints = new THREE.Points(pointsGeom, pointsMat)
    brainGroup.add(brainPoints)

    // Neural connections between nearby nodes
    const linePositions = []
    const lineColors = []
    const maxDist = 0.68
    const maxConnectionsPerNode = 4

    for (let i = 0; i < vectors.length; i++) {
      let connections = 0
      for (let j = i + 1; j < vectors.length; j++) {
        if (connections >= maxConnectionsPerNode) break
        const dist = vectors[i].distanceTo(vectors[j])
        if (dist < maxDist) {
          linePositions.push(
            vectors[i].x, vectors[i].y, vectors[i].z,
            vectors[j].x, vectors[j].y, vectors[j].z
          )
          const c1 = (i % 3 === 0) ? colorCyan : (i % 3 === 1 ? colorBlue : colorPurple)
          lineColors.push(c1.r, c1.g, c1.b, c1.r, c1.g, c1.b)
          connections++
        }
      }
    }

    const linesGeom = new THREE.BufferGeometry()
    linesGeom.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3))
    linesGeom.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3))

    const linesMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })

    const neuralLines = new THREE.LineSegments(linesGeom, linesMat)
    brainGroup.add(neuralLines)

    // Ambient floating neuron particles around the brain
    const ambientCount = 120
    const ambientPositions = new Float32Array(ambientCount * 3)
    const ambientColors = new Float32Array(ambientCount * 3)
    const ambientSpeeds = []

    for (let i = 0; i < ambientCount; i++) {
      const radius = 2.3 + Math.random() * 2.2
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      ambientPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      ambientPositions[i * 3 + 1] = radius * Math.cos(phi)
      ambientPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)

      const c = i % 2 === 0 ? colorCyan : colorPurple
      ambientColors[i * 3] = c.r
      ambientColors[i * 3 + 1] = c.g
      ambientColors[i * 3 + 2] = c.b
      ambientSpeeds.push(0.4 + Math.random() * 0.8)
    }

    const ambientGeom = new THREE.BufferGeometry()
    ambientGeom.setAttribute('position', new THREE.BufferAttribute(ambientPositions, 3))
    ambientGeom.setAttribute('color', new THREE.BufferAttribute(ambientColors, 3))

    const ambientMat = new THREE.PointsMaterial({
      size: 0.09,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })

    const ambientParticles = new THREE.Points(ambientGeom, ambientMat)
    scene.add(ambientParticles)

    // Outer dual 3D orbital rings
    const ringGeom = new THREE.TorusGeometry(2.65, 0.01, 12, 96)
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending
    })
    const ringMesh = new THREE.Mesh(ringGeom, ringMat)
    ringMesh.rotation.x = Math.PI * 0.38
    ringMesh.rotation.y = Math.PI * 0.14
    scene.add(ringMesh)

    const ring2Geom = new THREE.TorusGeometry(2.95, 0.008, 12, 96)
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending
    })
    const ring2Mesh = new THREE.Mesh(ring2Geom, ring2Mat)
    ring2Mesh.rotation.x = -Math.PI * 0.32
    ring2Mesh.rotation.y = Math.PI * 0.42
    scene.add(ring2Mesh)

    // Mouse parallax
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 }
    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      mouse.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.45
      mouse.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35
    }
    window.addEventListener('mousemove', handleMouseMove, { passive: true })

    // Resize observer
    const handleResize = () => {
      if (!container) return
      width = container.clientWidth || 500
      height = container.clientHeight || 500
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }
    window.addEventListener('resize', handleResize)

    // Animation loop
    let animId
    const clock = new THREE.Clock()

    const animate = () => {
      animId = requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()
      const scrollVal = progressRef.current || 0

      mouse.x += (mouse.targetX - mouse.x) * 0.05
      mouse.y += (mouse.targetY - mouse.y) * 0.05

      // Continuous rotation + scroll reactivity
      brainGroup.rotation.y = elapsed * 0.22 + scrollVal * Math.PI * 1.3 + mouse.x
      brainGroup.rotation.x = Math.sin(elapsed * 0.35) * 0.08 + mouse.y
      brainGroup.position.y = Math.sin(elapsed * 0.9) * 0.09

      // Pulse synaptic connection brightness
      const pulse = 0.24 + 0.16 * Math.sin(elapsed * 2.1) + Math.min(scrollVal * 0.25, 0.2)
      linesMat.opacity = pulse
      pointsMat.size = (variant === 'showcase' ? 0.17 : 0.15) + 0.02 * Math.sin(elapsed * 2.5)

      // Rotate ambient particles & dual 3D orbital rings
      ambientParticles.rotation.y = -elapsed * 0.08 + scrollVal * 0.6
      ambientParticles.rotation.z = elapsed * 0.04
      ringMesh.rotation.z = elapsed * 0.18 + scrollVal * 1.2
      ring2Mesh.rotation.z = -elapsed * 0.14 - scrollVal * 1.1
      ring2Mesh.rotation.x = -Math.PI * 0.32 + Math.sin(elapsed * 0.4) * 0.12

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', handleResize)
      pointsGeom.dispose()
      pointsMat.dispose()
      linesGeom.dispose()
      linesMat.dispose()
      ambientGeom.dispose()
      ambientMat.dispose()
      ringGeom.dispose()
      ringMat.dispose()
      ring2Geom.dispose()
      ring2Mat.dispose()
      glowTexture.dispose()
      renderer.dispose()
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [variant])

  return (
    <div
      ref={mountRef}
      className={`neural-brain-canvas ${className}`}
      aria-label="Interactive 3D Neural Brain Visualization"
    />
  )
}
