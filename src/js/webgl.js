/* ═══════════════════════════════════════
   WIZARTS PRO — WebGL / Three.js Scene
   Sphere · Cube · X-cross · Particles
   Mouse parallax · Scroll animations · Bloom
═══════════════════════════════════════ */

import * as THREE from 'three';
import { EffectComposer }  from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass }      from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass }      from 'three/addons/postprocessing/OutputPass.js';

export class WebGLScene {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.mouse  = { x: 0, y: 0, tx: 0, ty: 0 };
    this.objs   = {};
    this.clock  = new THREE.Clock();

    this._initRenderer();
    this._initScene();
    this._createLights();
    this._createSphere();
    this._createCube();
    this._createXCross();
    this._createParticles();
    this._createFloaters();
    this._bindEvents();
    this._setupScrollAnimations();
    this._tick();
  }

  /* ── Renderer + Composer ─────────────────────────────── */
  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha:     true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping         = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.3;
    this.container.appendChild(this.renderer.domElement);
  }

  _initScene() {
    this.scene  = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.set(0, 0, 9);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    const bloom = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.45,   // strength
      0.75,   // radius
      0.82    // threshold
    );
    this.composer.addPass(bloom);
    this.composer.addPass(new OutputPass());
  }

  /* ── Lights ──────────────────────────────────────────── */
  _createLights() {
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.7));

    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(5, 8, 6);
    this.scene.add(sun);

    this.pLight1 = new THREE.PointLight(0x6C4CDF, 3, 22); // purple
    this.pLight1.position.set(-4, 3, 2);
    this.scene.add(this.pLight1);

    this.pLight2 = new THREE.PointLight(0x71FFD0, 2, 18); // green accent
    this.pLight2.position.set(4, -2, 3);
    this.scene.add(this.pLight2);

    this.pLight3 = new THREE.PointLight(0xFDAC6C, 1.5, 14); // orange accent
    this.pLight3.position.set(2, 2, 4);
    this.scene.add(this.pLight3);
  }

  /* ── Sphere (hero centrepiece) ───────────────────────── */
  _createSphere() {
    const geo = new THREE.SphereGeometry(1.9, 80, 80);
    const mat = new THREE.MeshPhysicalMaterial({
      color:       0xDFD0F3,
      metalness:   0.06,
      roughness:   0.04,
      transmission:0.9,
      thickness:   2.2,
      iridescence: 1.0,
      iridescenceIOR: 1.9,
      iridescenceThicknessRange: [80, 900],
      transparent: true,
      opacity:     0.92,
      envMapIntensity: 1.5,
    });

    this.objs.sphere = new THREE.Mesh(geo, mat);
    this.objs.sphere.position.set(2.6, 0.4, -0.5);
    this.scene.add(this.objs.sphere);
  }

  /* ── Cube (rotating glass) ───────────────────────────── */
  _createCube() {
    const geo = new THREE.BoxGeometry(1.4, 1.4, 1.4);
    const mat = new THREE.MeshPhysicalMaterial({
      color:       0x6C4CDF,
      metalness:   0.5,
      roughness:   0.08,
      transmission:0.55,
      thickness:   1.2,
      transparent: true,
      opacity:     0.88,
    });

    this.objs.cube = new THREE.Mesh(geo, mat);
    this.objs.cube.position.set(-3.2, -1.2, -1.5);

    const edgeMat = new THREE.LineBasicMaterial({ color: 0xAAA7F4, transparent: true, opacity: 0.55 });
    const edges   = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
    this.objs.cube.add(edges);

    this.scene.add(this.objs.cube);
  }

  /* ── X Cross (orange) ────────────────────────────────── */
  _createXCross() {
    const group = new THREE.Group();
    const mat   = new THREE.MeshStandardMaterial({
      color:            0xFDAC6C,
      metalness:        0.25,
      roughness:        0.35,
      emissive:         0xFDAC6C,
      emissiveIntensity:0.15,
    });

    const arm1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 1.1, 4, 8), mat);
    const arm2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 1.1, 4, 8), mat);
    arm1.rotation.z =  Math.PI / 4;
    arm2.rotation.z = -Math.PI / 4;

    group.add(arm1, arm2);
    group.position.set(3.6, -2.6, 0.3);
    this.objs.xCross = group;
    this.scene.add(group);
  }

  /* ── Particles ───────────────────────────────────────── */
  _createParticles() {
    const count = 1000;
    const pos   = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 24;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 24;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 12 - 4;
      sizes[i]        = Math.random();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    const mat = new THREE.PointsMaterial({
      size:           0.04,
      color:          0xAAA7F4,
      transparent:    true,
      opacity:        0.5,
      sizeAttenuation:true,
    });

    this.objs.particles = new THREE.Points(geo, mat);
    this.scene.add(this.objs.particles);
  }

  /* ── Small decorative floaters ───────────────────────── */
  _createFloaters() {
    const group  = new THREE.Group();
    const baseMat = new THREE.MeshPhysicalMaterial({
      metalness:   0.3,
      roughness:   0.15,
      transparent: true,
      opacity:     0.55,
    });

    const configs = [
      { pos: [-1.8,  2.2, -1.2], color: 0xAAA7F4, geo: 'ico',  size: 0.22 },
      { pos: [ 1.2, -3.2,  0.8], color: 0x6C4CDF, geo: 'oct',  size: 0.18 },
      { pos: [-3.8,  0.8, -0.8], color: 0x71FFD0, geo: 'tet',  size: 0.15 },
      { pos: [ 4.2,  1.4, -1.8], color: 0xDFD0F3, geo: 'ico',  size: 0.28 },
      { pos: [ 0.6,  3.4, -2.2], color: 0xFDAC6C, geo: 'oct',  size: 0.14 },
      { pos: [-2.4, -2.8,  0.4], color: 0xAAA7F4, geo: 'tet',  size: 0.2  },
    ];

    configs.forEach((cfg, i) => {
      const mat = baseMat.clone();
      mat.color.set(cfg.color);

      let geo;
      if (cfg.geo === 'ico') geo = new THREE.IcosahedronGeometry(cfg.size, 0);
      if (cfg.geo === 'oct') geo = new THREE.OctahedronGeometry(cfg.size);
      if (cfg.geo === 'tet') geo = new THREE.TetrahedronGeometry(cfg.size);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...cfg.pos);
      mesh.userData = { speed: 0.3 + Math.random() * 0.8, offset: (i / configs.length) * Math.PI * 2 };
      group.add(mesh);
    });

    this.objs.floaters = group;
    this.scene.add(group);
  }

  /* ── Events ──────────────────────────────────────────── */
  _bindEvents() {
    window.addEventListener('mousemove', (e) => {
      this.mouse.tx = (e.clientX / window.innerWidth  - 0.5) * 2;
      this.mouse.ty = -(e.clientY / window.innerHeight - 0.5) * 2;
    });

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.composer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  /* ── Scroll-driven object choreography ───────────────── */
  _setupScrollAnimations() {
    const { sphere, cube, xCross } = this.objs;

    const stCfg = () => ({
      trigger:             '#smooth-content',
      start:               'top top',
      end:                 'bottom bottom',
      scrub:               2,
      invalidateOnRefresh: true,
    });

    // ── Sphere: floats through all sections ──────────────
    gsap.timeline({ scrollTrigger: stCfg() })
      .to(sphere.position, { x:  0.5, y:  1.8, z:  0.0, duration: 0.18, ease: 'none' })
      .to(sphere.position, { x: -2.0, y:  3.5, z: -2.0, duration: 0.24, ease: 'none' })
      .to(sphere.position, { x:  1.5, y: -1.5, z:  1.0, duration: 0.23, ease: 'none' })
      .to(sphere.position, { x: -1.0, y:  0.5, z:  0.5, duration: 0.20, ease: 'none' })
      .to(sphere.position, { x:  2.5, y:  2.0, z: -1.0, duration: 0.15, ease: 'none' });

    gsap.timeline({ scrollTrigger: stCfg() })
      .to(sphere.scale, { x: 1.3, y: 1.3, z: 1.3, duration: 0.20, ease: 'none' })
      .to(sphere.scale, { x: 0.8, y: 0.8, z: 0.8, duration: 0.30, ease: 'none' })
      .to(sphere.scale, { x: 1.1, y: 1.1, z: 1.1, duration: 0.25, ease: 'none' })
      .to(sphere.scale, { x: 1.0, y: 1.0, z: 1.0, duration: 0.25, ease: 'none' });

    // ── Cube: swings wide across the page ────────────────
    gsap.timeline({ scrollTrigger: stCfg() })
      .to(cube.position, { x:  1.8, y:  0.8, z: -0.5, duration: 0.20, ease: 'none' })
      .to(cube.position, { x: -1.5, y: -0.5, z:  0.0, duration: 0.25, ease: 'none' })
      .to(cube.position, { x:  3.0, y:  1.5, z: -2.0, duration: 0.25, ease: 'none' })
      .to(cube.position, { x: -2.8, y: -1.8, z:  0.8, duration: 0.30, ease: 'none' });

    gsap.timeline({ scrollTrigger: stCfg() })
      .to(cube.scale, { x: 1.4, y: 1.4, z: 1.4, duration: 0.25, ease: 'none' })
      .to(cube.scale, { x: 0.7, y: 0.7, z: 0.7, duration: 0.25, ease: 'none' })
      .to(cube.scale, { x: 1.2, y: 1.2, z: 1.2, duration: 0.25, ease: 'none' })
      .to(cube.scale, { x: 1.0, y: 1.0, z: 1.0, duration: 0.25, ease: 'none' });

    // ── X-cross: climbs diagonally up and down ────────────
    gsap.timeline({ scrollTrigger: stCfg() })
      .to(xCross.position, { x:  1.2, y: -0.5, z:  1.0, duration: 0.15, ease: 'none' })
      .to(xCross.position, { x: -2.5, y:  2.0, z: -0.5, duration: 0.25, ease: 'none' })
      .to(xCross.position, { x:  3.5, y: -0.5, z:  0.5, duration: 0.22, ease: 'none' })
      .to(xCross.position, { x: -1.5, y:  1.5, z: -1.0, duration: 0.23, ease: 'none' })
      .to(xCross.position, { x:  2.0, y:  3.0, z:  0.0, duration: 0.15, ease: 'none' });
  }

  /* ── Render loop ─────────────────────────────────────── */
  _tick() {
    const t = this.clock.getElapsedTime();

    // Smooth mouse lerp
    this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.055;
    this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.055;

    // Camera parallax
    this.camera.position.x += (this.mouse.x * 0.35 - this.camera.position.x) * 0.035;
    this.camera.position.y += (this.mouse.y * 0.25 - this.camera.position.y) * 0.035;
    this.camera.lookAt(this.scene.position);

    // Object self-rotations
    const { sphere, cube, xCross, particles, floaters } = this.objs;

    sphere.rotation.x = t * 0.07  + this.mouse.y * 0.15;
    sphere.rotation.y = t * 0.11  + this.mouse.x * 0.2;

    cube.rotation.x   = t * 0.28;
    cube.rotation.y   = t * 0.44;
    cube.rotation.z   = t * 0.16;

    xCross.rotation.z = t * 0.38;
    xCross.rotation.x = Math.sin(t * 0.45) * 0.4;
    xCross.rotation.y = Math.cos(t * 0.3)  * 0.3;

    particles.rotation.y = t * 0.018;
    particles.rotation.x = t * 0.009;

    floaters.children.forEach(m => {
      const { speed, offset } = m.userData;
      m.position.y += Math.sin(t * speed + offset) * 0.002;
      m.rotation.x  = t * 0.35 * speed;
      m.rotation.y  = t * 0.28 * speed;
    });

    // Orbiting lights
    this.pLight1.position.x = Math.sin(t * 0.4) * 5;
    this.pLight1.position.y = Math.cos(t * 0.3) * 3;
    this.pLight2.position.x = Math.cos(t * 0.35) * 4;
    this.pLight2.position.y = Math.sin(t * 0.55) * 2.5;
    this.pLight3.position.x = Math.sin(t * 0.6 + 1) * 3;
    this.pLight3.position.y = Math.cos(t * 0.42) * 3;

    this.composer.render();
    requestAnimationFrame(() => this._tick());
  }
}
