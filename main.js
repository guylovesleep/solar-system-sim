import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Setup Scene, Camera, Renderer
const canvasContainer = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 10000);
camera.position.set(0, 150, 400);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
canvasContainer.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxDistance = 2000;
controls.minDistance = 20;

// Texture Loader
const textureLoader = new THREE.TextureLoader();
const sunTexture = textureLoader.load('textures/sun.png');
const earthTexture = textureLoader.load('textures/earth.png');
const jupiterTexture = textureLoader.load('textures/jupiter.png');
const starsTexture = textureLoader.load('textures/stars.png');

// Background
scene.background = starsTexture;

// Lighting
const ambientLight = new THREE.AmbientLight(0x333333); // Dim ambient light
scene.add(ambientLight);

const sunLight = new THREE.PointLight(0xffffff, 3, 2000, 0); // Bright point light from sun
sunLight.position.set(0, 0, 0);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
scene.add(sunLight);

// Data structure for planets
const planetsData = [
    { name: "Mercury", radius: 2, distance: 30, speed: 0.04, color: 0x888888, desc: "The smallest planet in our solar system and nearest to the Sun." },
    { name: "Venus", radius: 4, distance: 45, speed: 0.015, color: 0xe3bb76, desc: "Venus is the second planet from the Sun and is Earth's closest planetary neighbor." },
    { name: "Earth", radius: 4.2, distance: 65, speed: 0.01, texture: earthTexture, desc: "Our home planet is the third planet from the Sun, and the only place we know of so far that's inhabited by living things." },
    { name: "Mars", radius: 2.5, distance: 85, speed: 0.008, color: 0xc1440e, desc: "Mars is the fourth planet from the Sun – a dusty, cold, desert world with a very thin atmosphere." },
    { name: "Jupiter", radius: 12, distance: 140, speed: 0.002, texture: jupiterTexture, desc: "Jupiter is more than twice as massive than the other planets of our solar system combined." },
    { name: "Saturn", radius: 10, distance: 200, speed: 0.0009, color: 0xe3e0c0, hasRings: true, desc: "Adorned with a dazzling, complex system of icy rings, Saturn is unique in our solar system." },
    { name: "Uranus", radius: 7, distance: 260, speed: 0.0004, color: 0x4b70dd, desc: "Uranus is the seventh planet from the Sun. It rotates at a nearly 90-degree angle from the plane of its orbit." },
    { name: "Neptune", radius: 6.5, distance: 320, speed: 0.0001, color: 0x274687, desc: "Neptune is the eighth and most distant major planet orbiting our Sun." }
];

// Create Sun
const sunGeometry = new THREE.SphereGeometry(16, 64, 64);
const sunMaterial = new THREE.MeshBasicMaterial({ 
    map: sunTexture,
    color: 0xffffee
});
const sun = new THREE.Mesh(sunGeometry, sunMaterial);
scene.add(sun);

// Add glowing effect to sun using a larger slightly transparent sphere
const glowGeometry = new THREE.SphereGeometry(18, 32, 32);
const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0xffaa00,
    transparent: true,
    opacity: 0.2,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide
});
const sunGlow = new THREE.Mesh(glowGeometry, glowMaterial);
scene.add(sunGlow);

// Arrays to hold planets for animation and interaction
const planetMeshes = [];
const planetGroup = new THREE.Group();
scene.add(planetGroup);

// Raycaster for planet selection
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const planetInfoPanel = document.getElementById('planet-info');
const infoTitle = document.getElementById('info-title');
const infoDesc = document.getElementById('info-desc');

planetsData.forEach((data) => {
    // Create orbit path
    const orbitGeometry = new THREE.RingGeometry(data.distance - 0.2, data.distance + 0.2, 128);
    const orbitMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xffffff, 
        transparent: true, 
        opacity: 0.15,
        side: THREE.DoubleSide
    });
    const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial);
    orbit.rotation.x = Math.PI / 2;
    scene.add(orbit);

    // Create planet pivot (for rotation around sun)
    const pivot = new THREE.Object3D();
    planetGroup.add(pivot);

    // Create planet mesh
    const geo = new THREE.SphereGeometry(data.radius, 32, 32);
    let mat;
    
    if (data.texture) {
        mat = new THREE.MeshStandardMaterial({ map: data.texture, roughness: 0.4 });
    } else {
        mat = new THREE.MeshStandardMaterial({ color: data.color, roughness: 0.7, metalness: 0.1 });
    }
    
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.x = data.distance;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    
    // Store data in userData for raycasting
    mesh.userData = { ...data };

    pivot.add(mesh);
    planetMeshes.push({ mesh, pivot, speed: data.speed });

    // Add Saturn's Rings
    if (data.hasRings) {
        const ringGeo = new THREE.RingGeometry(data.radius * 1.4, data.radius * 2.2, 64);
        const ringMat = new THREE.MeshStandardMaterial({ 
            color: 0xa89f91, 
            transparent: true, 
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2 + 0.2; // Slight tilt
        ring.receiveShadow = true;
        ring.castShadow = true;
        mesh.add(ring);
    }
});

// UI Controls
let timeScale = 1;
document.getElementById('speed-slider').addEventListener('input', (e) => {
    timeScale = parseFloat(e.target.value);
});

document.getElementById('reset-cam').addEventListener('click', () => {
    camera.position.set(0, 150, 400);
    controls.target.set(0, 0, 0);
    planetInfoPanel.classList.remove('visible');
});

// Handle Window Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Handle Mouse Click for Raycasting
window.addEventListener('click', (event) => {
    // Normalize mouse coordinates
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    // Raycast
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(planetGroup.children, true);

    if (intersects.length > 0) {
        const object = intersects[0].object;
        if (object.userData && object.userData.name) {
            // Show Info Panel
            infoTitle.innerText = object.userData.name;
            infoDesc.innerText = object.userData.desc;
            planetInfoPanel.classList.add('visible');

            // Focus Camera on Planet (simple version, wait for next animation frame)
            // It gets complex to follow a moving planet, so we just pan towards it.
        }
    } else {
        planetInfoPanel.classList.remove('visible');
    }
});


// Animation Loop
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    
    // Rotate Sun
    sun.rotation.y += 0.005 * timeScale;
    sunGlow.rotation.y -= 0.002 * timeScale;

    // Rotate Planets and Orbits
    planetMeshes.forEach((p) => {
        // Self rotation
        p.mesh.rotation.y += 0.02 * timeScale;
        
        // Orbit rotation
        p.pivot.rotation.y += p.speed * timeScale * 10 * delta;
    });

    controls.update();
    renderer.render(scene, camera);
}

animate();
