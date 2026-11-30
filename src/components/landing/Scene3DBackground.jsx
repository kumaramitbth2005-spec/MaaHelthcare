import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'

/**
 * Full-viewport Three.js 3D ambient neural particle field & floating geometric rings.
 * Responds smoothly to scroll position and mouse movement in 3D space.
 */
export default function Scene3DBackground({ scrollProgress = 0 }) {
  const mountRef = useRef(null)
  const scrollRef = useRef(scrollProgress)

  useEffect(() => {
    scrollRef.current = scrollProgress
  }, [scrollProgress])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    let width = window.innerWidth
    let height = window.innerHeight

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      })
    } catch {
      return
    }

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100)
    camera.position.set(0, 0, 12)

    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    // Soft radial glow texture
    const canvas = document.createElement('canvas')
    canvas.width = 32
    canvas.height = 32
    const ctx = canvas.getContext('2d')
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(0.35, 'rgba(56,189,248,0.7)')
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 32, 32)
    const particleTex = new THREE.CanvasTexture(canvas)

    // 3D Starfield / Neural Dust in Z-depth
    const count = 280
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const cCyan = new THREE.Color('#06b6d4')
    const cBlue = new THREE.Color('#3b82f6')
    const cPurple = new THREE.Color('#a855f7')

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 32
      positions[i * 3 + 1] = (Math.random() - 0.5) * 26
      positions[i * 3 + 2] = (Math.random() - 0.5) * 22 - 4

      const pick = i % 3 === 0 ? cCyan : (i % 3 === 1 ? cBlue : cPurple)
      colors[i * 3] = pick.r
      colors[i * 3 + 1] = pick.g
      colors[i * 3 + 2] = pick.b
    }

    const starGeom = new THREE.BufferGeometry()
    starGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    starGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const starMat = new THREE.PointsMaterial({
      size: 0.16,
      map: particleTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })

    const starField = new THREE.Points(starGeom, starMat)
    scene.add(starField)

    // Floating 3D Wireframe Icosahedrons (subtle tech depth)
    const shapes = []
    const shapeConfigs = [
      { pos: [-7.5, 3.5, -5], scale: 1.4, color: 0x06b6d4 },
      { pos: [7.8, -3.2, -7], scale: 1.8, color: 0x8b5cf6 },
      { pos: [-5.5, -5.5, -6], scale: 1.1, color: 0x3b82f6 }
    ]

    shapeConfigs.forEach((cfg) => {
      const geom = new THREE.IcosahedronGeometry(cfg.scale, 1)
      const mat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        wireframe: true,
        transparent: true,
        opacity: 0.11,
        blending: THREE.AdditiveBlending
      })
      const mesh = new THREE.Mesh(geom, mat)
      mesh.position.set(...cfg.pos)
      scene.add(mesh)
      shapes.push({ mesh, geom, mat })
    })

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
    const onMouseMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 1.4
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 1.0
    }
    window.addEventListener('mousemove', onMouseMove, { passive: true })

    const onResize = () => {
      width = window.innerWidth
      height = window.innerHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }
    window.addEventListener('resize', onResize)

    let animId
    const clock = new THREE.Clock()

    const animate = () => {
      animId = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()
      const s = scrollRef.current || 0

      mouse.x += (mouse.tx - mouse.x) * 0.04
      mouse.y += (mouse.ty - mouse.y) * 0.04

      camera.position.x = mouse.x
      camera.position.y = -mouse.y - s * 3.5
      camera.position.z = 12 - s * 2.5

      starField.rotation.y = t * 0.025 + s * 0.4
      starField.rotation.x = t * 0.012

      shapes.forEach((item, idx) => {
        item.mesh.rotation.x = t * (0.12 + idx * 0.04) + s * 1.5
        item.mesh.rotation.y = t * (0.16 + idx * 0.03)
      })

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('resize', onResize)
      starGeom.dispose()
      starMat.dispose()
      particleTex.dispose()
      shapes.forEach(({ geom, mat }) => {
        geom.dispose()
        mat.dispose()
      })
      renderer.dispose()
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div ref={mountRef} className="hm-3d-bg-canvas" aria-hidden="true" />
}
