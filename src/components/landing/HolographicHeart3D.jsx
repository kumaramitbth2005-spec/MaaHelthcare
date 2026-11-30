import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'

/**
 * Realistic double-beat ("lub-dub") cardiac waveform returning 0..1 intensity.
 */
function getCardiacPulse(t) {
  const cycle = (t * 1.15) % 1 // ~69 BPM
  // Primary ventricular systole ("lub")
  const lub = Math.exp(-Math.pow((cycle - 0.16) / 0.055, 2))
  // Secondary atrial/valvular snap ("dub")
  const dub = 0.58 * Math.exp(-Math.pow((cycle - 0.34) / 0.048, 2))
  return Math.min(lub + dub, 1)
}

/**
 * Procedural 3D Holographic Anatomical Heart with internal glowing veins/arteries,
 * intertwined metallic/neon orbital rings, and real-time lub-dub heartbeat animation.
 */
export default function HolographicHeart3D({ scrollProgress = 0, className = '' }) {
  const mountRef = useRef(null)
  const scrollRef = useRef(scrollProgress)

  useEffect(() => {
    scrollRef.current = scrollProgress
  }, [scrollProgress])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = container.clientWidth || 520
    let height = container.clientHeight || 520

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      })
    } catch {
      const fallback = document.createElement('div')
      fallback.className = 'hm-heart-fallback'
      fallback.setAttribute('aria-hidden', 'true')
      container.appendChild(fallback)
      return () => {
        if (fallback.parentNode === container) container.removeChild(fallback)
      }
    }

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100)
    camera.position.set(0, 0.1, 7.6)

    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.25
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    // Lighting for glass/iridescent reflections
    const ambient = new THREE.AmbientLight(0x88ccff, 1.1)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0x38bdf8, 2.4)
    keyLight.position.set(4, 5, 5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xa855f7, 2.2)
    rimLight.position.set(-5, -3, 3)
    scene.add(rimLight)

    const corePulseLight = new THREE.PointLight(0x22d3ee, 3.2, 12)
    corePulseLight.position.set(0, 0, 0.6)
    scene.add(corePulseLight)

    // Master group
    const rootGroup = new THREE.Group()
    scene.add(rootGroup)

    // Heart group (scales with lub-dub beat)
    const heartGroup = new THREE.Group()
    rootGroup.add(heartGroup)

    // Sculpted anatomical heart geometry (parametric 3D heart surface with asymmetry)
    const createAnatomicalHeartGeometry = () => {
      const geom = new THREE.SphereGeometry(1.35, 56, 44)
      const pos = geom.attributes.position
      const v = new THREE.Vector3()

      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i)
        const r = v.length()
        const nx = v.x / r
        const ny = v.y / r
        const nz = v.z / r

        // Anatomical tapering toward apex (bottom-left) + dual atrial bulges at top
        const taper = ny < 0 ? 1 + ny * 0.42 : 1 - ny * 0.12
        const cleft = Math.exp(-Math.pow(nx * 3.4, 2)) * (ny > 0.2 ? 0.24 : 0.05)
        const leftVentricleBulge = nx > 0 ? 1.12 : 0.94
        const apexShiftX = ny < -0.2 ? (ny + 0.2) * -0.32 : 0

        const px = nx * taper * leftVentricleBulge * 1.28 + apexShiftX
        const py = (ny * 1.38 - cleft * 0.45) * 1.15
        const pz = nz * taper * 0.95 * (1 - cleft * 0.3)

        pos.setXYZ(i, px, py, pz)
      }
      geom.computeVertexNormals()
      return geom
    }

    const heartGeom = createAnatomicalHeartGeometry()

    // Transparent iridescent glass-like outer shell
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#38bdf8'),
      emissive: new THREE.Color('#1e1b4b'),
      emissiveIntensity: 0.45,
      roughness: 0.12,
      metalness: 0.15,
      transmission: 0.65,
      thickness: 1.2,
      ior: 1.45,
      iridescence: 1.0,
      iridescenceIOR: 1.35,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.78
    })
    const heartMesh = new THREE.Mesh(heartGeom, glassMat)
    heartGroup.add(heartMesh)

    // Holographic wireframe overlay for scientific scan aesthetic
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending
    })
    const heartWire = new THREE.Mesh(heartGeom, wireMat)
    heartWire.scale.setScalar(1.015)
    heartGroup.add(heartWire)

    // Anatomical Aortic Arch & Vessels
    const vesselMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#818cf8'),
      emissive: new THREE.Color('#4f46e5'),
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.25,
      transparent: true,
      opacity: 0.72
    })

    const aortaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.05, 0.85, 0.05),
      new THREE.Vector3(-0.08, 1.45, 0.02),
      new THREE.Vector3(0.25, 1.72, -0.08),
      new THREE.Vector3(0.55, 1.38, -0.25)
    ])
    const aortaGeom = new THREE.TubeGeometry(aortaCurve, 24, 0.22, 14, false)
    const aortaMesh = new THREE.Mesh(aortaGeom, vesselMat)
    heartGroup.add(aortaMesh)

    const venaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.55, 0.72, -0.05),
      new THREE.Vector3(-0.62, 1.35, -0.1),
      new THREE.Vector3(-0.58, 1.65, -0.12)
    ])
    const venaGeom = new THREE.TubeGeometry(venaCurve, 16, 0.16, 12, false)
    const venaMesh = new THREE.Mesh(venaGeom, vesselMat)
    heartGroup.add(venaMesh)

    // Glowing internal coronary arteries & veins
    const arteryMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    })
    const veinMat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    })

    const vesselGeoms = [aortaGeom, venaGeom]
    const coronaryPaths = [
      {
        mat: arteryMat,
        pts: [
          new THREE.Vector3(0.05, 0.75, 0.62),
          new THREE.Vector3(0.18, 0.25, 0.92),
          new THREE.Vector3(0.32, -0.35, 0.78),
          new THREE.Vector3(0.22, -0.95, 0.42)
        ]
      },
      {
        mat: veinMat,
        pts: [
          new THREE.Vector3(-0.22, 0.68, 0.64),
          new THREE.Vector3(-0.48, 0.18, 0.82),
          new THREE.Vector3(-0.35, -0.45, 0.68),
          new THREE.Vector3(-0.05, -0.92, 0.35)
        ]
      },
      {
        mat: arteryMat,
        pts: [
          new THREE.Vector3(0.12, 0.45, -0.68),
          new THREE.Vector3(0.45, -0.05, -0.78),
          new THREE.Vector3(0.25, -0.72, -0.52)
        ]
      }
    ]

    coronaryPaths.forEach(({ mat, pts }) => {
      const c = new THREE.CatmullRomCurve3(pts)
      const g = new THREE.TubeGeometry(c, 24, 0.032, 8, false)
      vesselGeoms.push(g)
      heartGroup.add(new THREE.Mesh(g, mat))
    })

    // Intertwined Metallic / Neon Orbital Rings
    const rings = []
    const ringConfigs = [
      { radius: 2.15, tube: 0.028, color: 0x38bdf8, rx: 0.65, ry: 0.35, speedZ: 0.42, speedY: 0.18 },
      { radius: 2.42, tube: 0.022, color: 0xa855f7, rx: -0.58, ry: 0.72, speedZ: -0.34, speedY: 0.24 },
      { radius: 2.68, tube: 0.018, color: 0x22d3ee, rx: 1.15, ry: -0.45, speedZ: 0.26, speedY: -0.22 }
    ]

    ringConfigs.forEach((cfg) => {
      const geom = new THREE.TorusGeometry(cfg.radius, cfg.tube, 18, 110)
      const mat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 0.85,
        metalness: 0.88,
        roughness: 0.15,
        transparent: true,
        opacity: 0.82
      })
      const mesh = new THREE.Mesh(geom, mat)
      mesh.rotation.x = cfg.rx
      mesh.rotation.y = cfg.ry
      rootGroup.add(mesh)
      rings.push({ mesh, geom, mat, cfg })
    })

    // Ambient Neural Particles around the heart
    const pCount = 110
    const pPos = new Float32Array(pCount * 3)
    const pCol = new Float32Array(pCount * 3)
    const c1 = new THREE.Color('#22d3ee')
    const c2 = new THREE.Color('#a855f7')
    for (let i = 0; i < pCount; i++) {
      const rad = 2.0 + Math.random() * 1.9
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      pPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta)
      pPos[i * 3 + 1] = rad * Math.cos(phi)
      pPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta)
      const c = i % 2 === 0 ? c1 : c2
      pCol[i * 3] = c.r
      pCol[i * 3 + 1] = c.g
      pCol[i * 3 + 2] = c.b
    }
    const pGeom = new THREE.BufferGeometry()
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
    pGeom.setAttribute('color', new THREE.BufferAttribute(pCol, 3))
    const pMat = new THREE.PointsMaterial({
      size: 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
    const particles = new THREE.Points(pGeom, pMat)
    rootGroup.add(particles)

    // Mouse parallax
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
    const onMouseMove = (e) => {
      const rect = container.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      mouse.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 0.45
      mouse.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 0.32
    }
    window.addEventListener('mousemove', onMouseMove, { passive: true })

    const onResize = () => {
      if (!container) return
      width = container.clientWidth || 520
      height = container.clientHeight || 520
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

      if (!prefersReducedMotion) {
        mouse.x += (mouse.tx - mouse.x) * 0.05
        mouse.y += (mouse.ty - mouse.y) * 0.05

        // Lub-dub heartbeat pulse
        const beat = getCardiacPulse(t)
        const scaleVal = 1 + beat * 0.075
        heartGroup.scale.set(scaleVal, scaleVal * (1 + beat * 0.015), scaleVal)

        // Synchronized core glow & internal vessel pulse
        corePulseLight.intensity = 2.6 + beat * 3.8 + s * 1.8
        arteryMat.opacity = 0.62 + beat * 0.38
        veinMat.opacity = 0.58 + beat * 0.36
        glassMat.emissiveIntensity = 0.38 + beat * 0.35

        // Float & scroll-linked rotation
        rootGroup.position.y = Math.sin(t * 1.1) * 0.08
        rootGroup.rotation.y = t * 0.2 + s * Math.PI * 1.2 + mouse.x
        rootGroup.rotation.x = Math.sin(t * 0.4) * 0.06 + mouse.y

        // Orbital rings speed up smoothly on scroll
        const speedBoost = 1 + s * 2.4
        rings.forEach(({ mesh, cfg }) => {
          mesh.rotation.z += 0.008 * cfg.speedZ * speedBoost
          mesh.rotation.y += 0.006 * cfg.speedY * speedBoost
        })

        particles.rotation.y = -t * 0.1
      }

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('resize', onResize)
      heartGeom.dispose()
      glassMat.dispose()
      wireMat.dispose()
      vesselMat.dispose()
      arteryMat.dispose()
      veinMat.dispose()
      vesselGeoms.forEach((g) => g.dispose())
      rings.forEach(({ geom, mat }) => {
        geom.dispose()
        mat.dispose()
      })
      pGeom.dispose()
      pMat.dispose()
      renderer.dispose()
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={mountRef}
      className={`hm-heart-3d-canvas ${className}`}
      aria-label="Interactive 3D Holographic Anatomical Heart"
    />
  )
}
