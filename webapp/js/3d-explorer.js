/**
 * 3d-explorer.js
 * Cinematic Sahyadri Fort 3D Experience for Fort Explorer - Maharashtra Fort Tourism Website
 * Features: Mountain terrain, procedural fort, scroll-triggered animations, sky gradient, cinematic lighting
 */

document.addEventListener("DOMContentLoaded", () => {
    const containers = document.querySelectorAll(".canvas-3d-container");
    if (containers.length === 0) return;

    // Lazy-load using IntersectionObserver for performance
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const container = entry.target;
                initSahyadriScene(container);
                obs.unobserve(container);
            }
        });
    }, { threshold: 0.15 });

    containers.forEach(container => observer.observe(container));

    // ─────────────────────────────────────────────────────────────────────────
    // MAIN SCENE INIT
    // ─────────────────────────────────────────────────────────────────────────
    function initSahyadriScene(container) {
        const modelPath = container.getAttribute("data-model");
        if (!modelPath) return;

        const fortName = container.getAttribute("data-fort-name") || "Sahyadri Fort";
        const width  = container.clientWidth;
        const height = container.clientHeight || 550;

        // ── Scene ──────────────────────────────────────────────────────────────
        const scene = new THREE.Scene();

        // Sky gradient background using a large sphere with vert-colored shader
        buildSkyDome(scene);

        // Atmospheric fog that matches the horizon sky color
        scene.fog = new THREE.Fog(0x8ab4d4, 80, 260);
        // Fill background for areas above sky-dome horizon
        scene.background = new THREE.Color(0x2b6cb0);


        // ── Camera ────────────────────────────────────────────────────────────
        const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
        camera.position.set(0, 18, 52);
        camera.lookAt(0, 4, 0);

        // ── Renderer ──────────────────────────────────────────────────────────
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.domElement.style.borderRadius = '15px';
        renderer.domElement.style.opacity     = '0';
        renderer.domElement.style.transition  = 'opacity 1.8s ease';
        container.appendChild(renderer.domElement);

        // ── Lighting ──────────────────────────────────────────────────────────
        buildCinematicLighting(scene);

        // ── Controls ──────────────────────────────────────────────────────────
        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping  = true;
        controls.dampingFactor  = 0.06;
        controls.autoRotate     = true;
        controls.autoRotateSpeed = 0.7;
        controls.minDistance    = 15;
        controls.maxDistance    = 120;
        controls.maxPolarAngle  = Math.PI / 2.05;
        controls.target.set(0, 4, 0);

        // ── Environment ───────────────────────────────────────────────────────
        buildTerrain(scene);
        addVegetation(scene);
        addDistantMountains(scene);
        addClouds(scene);

        // ── Loading indicator ─────────────────────────────────────────────────
        const loadingEl = createLoadingEl(container);

        // ── Try loading real GLB model ─────────────────────────────────────────
        const loader = new THREE.GLTFLoader();
        loader.load(
            modelPath,
            (gltf) => {
                if (container.contains(loadingEl)) container.removeChild(loadingEl);
                const model = gltf.scene;
                autoScaleAndCenter(model, scene, 22);
                animateModelIn(renderer.domElement, controls);
            },
            (xhr) => {
                if (xhr.total && loadingEl.querySelector('.ld-pct')) {
                    loadingEl.querySelector('.ld-pct').textContent =
                        `Loading… ${Math.round(xhr.loaded / xhr.total * 100)}%`;
                }
            },
            () => {
                // GLB not found → build beautiful procedural Sahyadri fort
                if (container.contains(loadingEl)) container.removeChild(loadingEl);
                buildSahyadriFort(scene);
                animateModelIn(renderer.domElement, controls);
                addProceduralBadge(container);
            }
        );

        // ── Scroll-driven cinematic animation phase ───────────────────────────
        let scrollAnimDone = false;
        const animateCinematicIntro = () => {
            if (scrollAnimDone) return;
            scrollAnimDone = true;
            // camera dolly-in animation over 2.5s
            const startZ = 80;
            const endZ   = 52;
            camera.position.set(0, 22, startZ);
            const startTime = performance.now();
            const dolly = () => {
                const elapsed = (performance.now() - startTime) / 1000;
                const t = Math.min(elapsed / 2.5, 1);
                const ease = 1 - Math.pow(1 - t, 3); // cubic ease-out
                camera.position.z = startZ + (endZ - startZ) * ease;
                camera.position.y = 22 + (18 - 22) * ease;
                if (t < 1) requestAnimationFrame(dolly);
            };
            dolly();
        };

        // Trigger cinematic intro once the container is in view
        const scrollObs = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    animateCinematicIntro();
                    scrollObs.unobserve(e.target);
                }
            });
        }, { threshold: 0.4 });
        scrollObs.observe(container);

        // ── Animate time-of-day sun ───────────────────────────────────────────
        let clock = 0;
        const sunLight = scene.userData.sunLight;

        // ── Main render loop ──────────────────────────────────────────────────
        let animId;
        function animate() {
            animId = requestAnimationFrame(animate);
            controls.update();
            // Slowly shift sunlight for cinematic lighting flicker
            if (sunLight) {
                clock += 0.003;
                sunLight.intensity = 2.2 + Math.sin(clock) * 0.15;
            }
            renderer.render(scene, camera);
        }
        animate();

        // ── Resize ─────────────────────────────────────────────────────────────
        const onResize = () => {
            const w = container.clientWidth;
            const h = container.clientHeight || 550;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        window.addEventListener('resize', onResize);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // SKY DOME (Sahyadri sky - warm golden horizon → blue zenith)
    // ─────────────────────────────────────────────────────────────────────────
    function buildSkyDome(scene) {
        const skyGeo = new THREE.SphereGeometry(400, 32, 16);
        skyGeo.scale(-1, 1, 1); // invert so inside faces camera

        // Use ShaderMaterial for vertical gradient
        const skyMat = new THREE.ShaderMaterial({
            uniforms: {
                topColor:    { value: new THREE.Color(0x2b6cb0) },   // deep blue zenith
                horizonColor:{ value: new THREE.Color(0x8ab4d4) },   // hazy horizon
                sunsetColor: { value: new THREE.Color(0xf6ad55) },   // warm glow near horizon
                offset:      { value: 0.15 },
                exponent:    { value: 0.5 }
            },
            vertexShader: `
                varying vec3 vWorldPosition;
                void main() {
                    vec4 worldPos = modelMatrix * vec4(position, 1.0);
                    vWorldPosition = worldPos.xyz;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 topColor;
                uniform vec3 horizonColor;
                uniform vec3 sunsetColor;
                uniform float offset;
                uniform float exponent;
                varying vec3 vWorldPosition;
                void main() {
                    float h = normalize(vWorldPosition + offset).y;
                    float t = max(0.0, h);
                    vec3 col = mix(horizonColor, topColor, pow(t, exponent));
                    // Add golden sunset band at horizon
                    float sunBand = pow(max(0.0, 0.08 - h), 2.0) * 25.0;
                    col = mix(col, sunsetColor, clamp(sunBand, 0.0, 1.0));
                    gl_FragColor = vec4(col, 1.0);
                }
            `,
            side: THREE.BackSide,
            depthWrite: false,
        });

        scene.add(new THREE.Mesh(skyGeo, skyMat));
    }

    // ─────────────────────────────────────────────────────────────────────────
    // CINEMATIC LIGHTING (Sahyadri afternoon sun)
    // ─────────────────────────────────────────────────────────────────────────
    function buildCinematicLighting(scene) {
        // Warm ambient sky light
        const hemi = new THREE.HemisphereLight(0x8ab4d4, 0x2d5a1b, 0.7);
        scene.add(hemi);

        // Main sun directional light
        const sun = new THREE.DirectionalLight(0xffecd2, 2.2);
        sun.position.set(40, 70, 30);
        sun.castShadow = true;
        sun.shadow.mapSize.width  = 2048;
        sun.shadow.mapSize.height = 2048;
        sun.shadow.camera.near = 0.5;
        sun.shadow.camera.far  = 300;
        sun.shadow.camera.left  = -70;
        sun.shadow.camera.right =  70;
        sun.shadow.camera.top   =  70;
        sun.shadow.camera.bottom= -70;
        sun.shadow.bias = -0.0005;
        scene.add(sun);
        scene.userData.sunLight = sun;

        // Cool blue fill from opposite side (sky bounce)
        const fill = new THREE.DirectionalLight(0x6ab4ff, 0.4);
        fill.position.set(-30, 20, -30);
        scene.add(fill);

        // Subtle rim back-light
        const rim = new THREE.DirectionalLight(0xffddaa, 0.3);
        rim.position.set(0, 10, -60);
        scene.add(rim);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // TERRAIN (basalt plateau on rocky mountain)
    // ─────────────────────────────────────────────────────────────────────────
    function buildTerrain(scene) {
        const texLoader = new THREE.TextureLoader();

        // ── Rocky mountain base ──────────────────────────────────────────────
        const mountainGeo = new THREE.ConeGeometry(70, 52, 7, 1);
        // Perturb vertices for irregular rocky shape
        const pos = mountainGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const y = pos.getY(i);
            if (y < 24) { // don't distort the peak plateau
                pos.setX(i, pos.getX(i) + (Math.random() - 0.5) * 10);
                pos.setZ(i, pos.getZ(i) + (Math.random() - 0.5) * 10);
            }
        }
        mountainGeo.computeVertexNormals();

        const rockMat = new THREE.MeshStandardMaterial({
            color: 0x4a4540,
            roughness: 0.95,
            metalness: 0.05,
        });
        const mountain = new THREE.Mesh(mountainGeo, rockMat);
        mountain.position.y = -28;
        mountain.castShadow = true;
        mountain.receiveShadow = true;
        scene.add(mountain);

        // ── Green plateau top ─────────────────────────────────────────────────
        const plateauGeo = new THREE.CylinderGeometry(13, 16, 2.5, 7);
        const plateauMat = new THREE.MeshStandardMaterial({
            color: 0x2d5a1b,
            roughness: 0.9,
            metalness: 0.0,
        });
        const plateau = new THREE.Mesh(plateauGeo, plateauMat);
        plateau.position.y = -1;
        plateau.receiveShadow = true;
        plateau.castShadow   = true;
        scene.add(plateau);

        // ── Ground plane extending outward ────────────────────────────────────
        const groundGeo = new THREE.PlaneGeometry(600, 600, 1, 1);
        const groundMat = new THREE.MeshStandardMaterial({
            color: 0x1d3b10,
            roughness: 1.0,
            metalness: 0.0,
        });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -26;
        ground.receiveShadow = true;
        scene.add(ground);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // DISTANT MOUNTAIN RIDGES (Sahyadri silhouette)
    // ─────────────────────────────────────────────────────────────────────────
    function addDistantMountains(scene) {
        const ridgeMat = new THREE.MeshStandardMaterial({
            color: 0x2e4a38,
            roughness: 1.0,
            fog: true,
        });

        const ridgeConfigs = [
            { x: -130, z: -80,  scale: [1.4, 1.0, 1] },
            { x: 100,  z: -100, scale: [1.2, 1.2, 1] },
            { x: -80,  z: -140, scale: [1.8, 0.8, 1] },
            { x: 50,   z: -160, scale: [2.0, 1.1, 1] },
            { x: -30,  z: -130, scale: [1.5, 0.9, 1] },
        ];

        ridgeConfigs.forEach(r => {
            const geo = new THREE.ConeGeometry(50, 70, 5, 1);
            const mesh = new THREE.Mesh(geo, ridgeMat);
            mesh.position.set(r.x, -40, r.z);
            mesh.scale.set(r.scale[0], r.scale[1], r.scale[2]);
            scene.add(mesh);
        });
    }

    // ─────────────────────────────────────────────────────────────────────────
    // VEGETATION (trees on plateau and mountain slopes)
    // ─────────────────────────────────────────────────────────────────────────
    function addVegetation(scene) {
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3d11, roughness: 1.0 });
        const leafMat  = new THREE.MeshStandardMaterial({ color: 0x2d6a1f, roughness: 0.9 });

        function addTree(x, y, z, scale = 1) {
            const group = new THREE.Group();
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15*scale, 0.2*scale, 1.2*scale, 5), trunkMat);
            trunk.position.y = 0.6 * scale;
            trunk.castShadow = true;
            group.add(trunk);

            // Two cone layers for the canopy
            [1.6, 1.1].forEach((cy, i) => {
                const cone = new THREE.Mesh(
                    new THREE.ConeGeometry((0.7 - i * 0.1) * scale, 1.2 * scale, 6),
                    leafMat
                );
                cone.position.y = cy * scale;
                cone.castShadow = true;
                group.add(cone);
            });

            group.position.set(x, y, z);
            scene.add(group);
        }

        // Trees scattered on the plateau periphery
        const treePosns = [
            [-9, 0, -7], [10, 0, -6], [-11, 0, 4], [8, 0, 8],
            [-6, 0, 11], [5, 0, -12], [-12, 0, -1], [12, 0, 1],
        ];
        treePosns.forEach(p => addTree(p[0], p[1], p[2], 0.8 + Math.random() * 0.4));

        // Sparse trees on mountain slopes
        for (let i = 0; i < 18; i++) {
            const angle  = Math.random() * Math.PI * 2;
            const radius = 18 + Math.random() * 25;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            const y = -3 - Math.pow(radius / 30, 1.5) * 18;
            addTree(x, y, z, 0.5 + Math.random() * 0.5);
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // CLOUDS (wispy mountain clouds)
    // ─────────────────────────────────────────────────────────────────────────
    function addClouds(scene) {
        const cloudMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.75,
            roughness: 1.0,
            metalness: 0.0,
            depthWrite: false,
        });

        function makeCloud(x, y, z) {
            const group = new THREE.Group();
            for (let i = 0; i < 5; i++) {
                const r = 4 + Math.random() * 5;
                const blob = new THREE.Mesh(new THREE.SphereGeometry(r, 7, 5), cloudMat);
                blob.position.set(
                    (Math.random() - 0.5) * 14,
                    (Math.random() - 0.5) * 4,
                    (Math.random() - 0.5) * 8
                );
                blob.scale.y = 0.45;
                group.add(blob);
            }
            group.position.set(x, y, z);
            scene.add(group);

            // Drift clouds slowly
            (function drift() {
                requestAnimationFrame(drift);
                group.position.x += 0.008;
                if (group.position.x > 200) group.position.x = -200;
            })();
        }

        makeCloud(-90, 35,  -60);
        makeCloud( 80, 42, -100);
        makeCloud(-40, 28,  -90);
        makeCloud(120, 38,  -50);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // PROCEDURAL SAHYADRI FORT
    // ─────────────────────────────────────────────────────────────────────────
    function buildSahyadriFort(scene) {
        const group = new THREE.Group();

        const stoneDark = new THREE.MeshStandardMaterial({ color: 0x3d3830, roughness: 0.9, metalness: 0.05 });
        const stoneMid  = new THREE.MeshStandardMaterial({ color: 0x5a524a, roughness: 0.85 });
        const stoneLight= new THREE.MeshStandardMaterial({ color: 0x7a7068, roughness: 0.8 });
        const orangeTile= new THREE.MeshStandardMaterial({ color: 0xa0522d, roughness: 0.85 });
        const saffron   = new THREE.MeshStandardMaterial({ color: 0xff9933, roughness: 0.8, emissive: 0x441100 });

        // ── Outer rampart wall (octagonal) ───────────────────────────────────
        const wallR = 9.5;
        const wallH = 3.5;
        for (let i = 0; i < 8; i++) {
            const a1 = (i / 8) * Math.PI * 2;
            const a2 = ((i + 1) / 8) * Math.PI * 2;
            const x1 = Math.cos(a1) * wallR, z1 = Math.sin(a1) * wallR;
            const x2 = Math.cos(a2) * wallR, z2 = Math.sin(a2) * wallR;
            const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;

            const wallGeo = new THREE.BoxGeometry(
                Math.sqrt((x2-x1)**2 + (z2-z1)**2) + 0.2,
                wallH + 1.5, 1.2
            );
            const wall = new THREE.Mesh(wallGeo, stoneDark);
            wall.position.set(mx, wallH / 2, mz);
            wall.rotation.y = Math.atan2(z2 - z1, x2 - x1) + Math.PI / 2;
            wall.castShadow = true;
            wall.receiveShadow = true;
            group.add(wall);

            // Merlons (battlements) on top of each wall segment
            const numMerlons = 3;
            for (let m = 0; m < numMerlons; m++) {
                const t = (m + 0.5) / numMerlons;
                const bx = x1 + (x2 - x1) * t;
                const bz = z1 + (z2 - z1) * t;
                const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 1.0), stoneMid);
                merlon.position.set(bx, wallH + 1.2, bz);
                merlon.castShadow = true;
                group.add(merlon);
            }
        }

        // ── Corner bastions ───────────────────────────────────────────────────
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const bx = Math.cos(angle) * wallR;
            const bz = Math.sin(angle) * wallR;

            // Cylindrical bastion
            const bastion = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, wallH + 2.5, 9), stoneDark);
            bastion.position.set(bx, (wallH + 2.5) / 2, bz);
            bastion.castShadow = true;
            bastion.receiveShadow = true;
            group.add(bastion);

            // Bastion top cap
            const cap = new THREE.Mesh(new THREE.ConeGeometry(1.8, 2.2, 9), orangeTile);
            cap.position.set(bx, wallH + 2.5 + 1.1, bz);
            cap.castShadow = true;
            group.add(cap);
        }

        // ── Inner keep (main palace/darbar) ──────────────────────────────────
        const keep = new THREE.Mesh(new THREE.BoxGeometry(7, 7, 7), stoneMid);
        keep.position.y = 3.5;
        keep.castShadow = true;
        keep.receiveShadow = true;
        group.add(keep);

        // Keep second floor
        const keep2 = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4, 5.5), stoneLight);
        keep2.position.y = 9;
        keep2.castShadow = true;
        group.add(keep2);

        // Pyramidal roof over keep
        const keepRoof = new THREE.Mesh(new THREE.ConeGeometry(5, 5, 4), orangeTile);
        keepRoof.position.y = 13.5;
        keepRoof.rotation.y = Math.PI / 4;
        keepRoof.castShadow = true;
        group.add(keepRoof);

        // ── Gate entrance ─────────────────────────────────────────────────────
        const gateGeo = new THREE.BoxGeometry(3.5, wallH + 1, 1.5);
        const gate = new THREE.Mesh(gateGeo, stoneMid);
        gate.position.set(0, (wallH + 1) / 2, wallR - 0.3);
        gate.castShadow = true;
        group.add(gate);

        // Gate arch frame
        const archLeft = new THREE.Mesh(new THREE.BoxGeometry(0.5, wallH + 0.5, 1.5), stoneDark);
        archLeft.position.set(-1.5, (wallH + 0.5) / 2, wallR - 0.3);
        group.add(archLeft);
        const archRight = archLeft.clone();
        archRight.position.x = 1.5;
        group.add(archRight);

        // ── Saffron flag on highest point ─────────────────────────────────────
        const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5, 6), stoneDark);
        flagPole.position.set(0, 19, 0);
        group.add(flagPole);

        // Flag cloth (flat box)
        const flag = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.2, 0.05), saffron);
        flag.position.set(1.25, 21.2, 0);
        flag.castShadow = true;
        group.add(flag);

        // ── Small decorative courtyard steps ─────────────────────────────────
        [0, 0.3, 0.6].forEach((h, i) => {
            const step = new THREE.Mesh(new THREE.BoxGeometry(3 - i * 0.5, 0.3, 1), stoneDark);
            step.position.set(0, h, wallR + 1 + i * 0.3);
            group.add(step);
        });

        group.position.y = 0.5;
        scene.add(group);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // HELPERS
    // ─────────────────────────────────────────────────────────────────────────
    function autoScaleAndCenter(model, scene, targetSize) {
        const box = new THREE.Box3().setFromObject(model);
        const c   = box.getCenter(new THREE.Vector3());
        const sz  = box.getSize(new THREE.Vector3());
        const maxD = Math.max(sz.x, sz.y, sz.z);
        const scale = targetSize / maxD;
        model.scale.setScalar(scale);
        model.position.sub(c.multiplyScalar(scale));
        model.traverse(n => {
            if (n.isMesh) {
                n.castShadow    = true;
                n.receiveShadow = true;
            }
        });
        scene.add(model);
    }

    function animateModelIn(canvas, controls) {
        canvas.style.opacity = '1';
        // Slow-down autorotate after 6s so user can take over
        setTimeout(() => { controls.autoRotateSpeed = 0.4; }, 6000);
    }

    function createLoadingEl(container) {
        const el = document.createElement('div');
        el.className = 'loading-3d-indicator';
        el.innerHTML =
            `<i class="fa-solid fa-mountain fa-2x" style="color:#D4A373"></i>
             <p>Building Sahyadri Environment…</p>
             <p class="ld-pct" style="font-size:0.8rem;opacity:0.6"></p>`;
        container.appendChild(el);
        return el;
    }

    function addProceduralBadge(container) {
        const badge = document.createElement('div');
        badge.innerHTML = '⛰ Sahyadri Procedural Scene';
        Object.assign(badge.style, {
            position: 'absolute', bottom: '14px', right: '18px',
            background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)',
            color: 'rgba(255,220,150,0.8)', padding: '4px 12px',
            borderRadius: '20px', fontSize: '0.72rem',
            letterSpacing: '0.8px', pointerEvents: 'none',
        });
        container.appendChild(badge);
    }
});
