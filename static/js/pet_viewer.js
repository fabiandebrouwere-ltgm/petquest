import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

class Ball {
    constructor(scene) {
        this.scene = scene;
        this.mesh = new THREE.Mesh(
            new THREE.SphereGeometry(0.15, 16, 16),
            new THREE.MeshLambertMaterial({ color: 0xff3333 }) // Red ball
        );
        this.mesh.castShadow = true;
        this.mesh.visible = false;
        this.scene.add(this.mesh);

        this.active = false;
        this.velocity = new THREE.Vector3();
        this.target = new THREE.Vector3();
        this.isHeld = false;
    }

    throwAt(targetPos) {
        this.mesh.visible = true;
        this.active = true;
        this.isHeld = false;
        this.mesh.position.set(0, 1.5, 5); // Start near camera
        this.scene.add(this.mesh); // Ensure it's in world space

        // Simple parabolic arc physics setup
        this.target.copy(targetPos);

        // Calculate velocity to hit target
        const dist = this.mesh.position.distanceTo(targetPos);
        const duration = 1.0; // Seconds to hit target

        this.velocity.subVectors(targetPos, this.mesh.position).multiplyScalar(1 / duration);
        this.velocity.y = 8; // Arc height impulse
    }

    update(dt) {
        if (!this.active || this.isHeld) return;

        // Physics
        this.velocity.y -= 15 * dt; // Gravity
        this.mesh.position.addScaledVector(this.velocity, dt);

        // Floor collision
        if (this.mesh.position.y < 0.15) {
            this.mesh.position.y = 0.15;
            this.velocity.set(0, 0, 0);
            this.active = false; // Stopped
        }
    }
}

class Dog3D {
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.scene.add(this.group);

        // Materials Palette
        this.materials = {
            fur: new THREE.MeshLambertMaterial({ color: 0xD2B48C }), // Tan/Light Brown
            furDark: new THREE.MeshLambertMaterial({ color: 0x8B4513 }), // Dark Brown Ears/Spots
            belly: new THREE.MeshLambertMaterial({ color: 0xFFE4C4 }), // Bisque
            nose: new THREE.MeshLambertMaterial({ color: 0x1a1a1a }),
            eye: new THREE.MeshLambertMaterial({ color: 0x000000 }),
            shading: new THREE.MeshLambertMaterial({ color: 0x000000, transparent: true, opacity: 0.1 })
        };

        this.parts = {
            legs: []
        };

        this.build();

        // Animation State
        this.state = 'idle';
        this.stateTime = 0;
        this.globalTime = 0;

        // Game objects reference
        this.ball = null;
    }

    build() {
        // --- Body Group (Center of Mass) ---
        this.parts.bodyGroup = new THREE.Group();
        this.parts.bodyGroup.position.y = 1.5;
        this.group.add(this.parts.bodyGroup);

        // Main Body
        const bodyGeo = new THREE.BoxGeometry(1.4, 1.1, 2.2);
        this.parts.body = new THREE.Mesh(bodyGeo, this.materials.fur);
        this.parts.body.castShadow = true;
        this.parts.bodyGroup.add(this.parts.body);

        // Belly Patch
        const bellyGeo = new THREE.BoxGeometry(1.0, 0.1, 1.8);
        const belly = new THREE.Mesh(bellyGeo, this.materials.belly);
        belly.position.y = -0.51;
        this.parts.bodyGroup.add(belly);

        // --- Head Group ---
        this.parts.headGroup = new THREE.Group();
        this.parts.headGroup.position.set(0, 0.8, 1.2); // Relative to BodyGroup
        this.parts.bodyGroup.add(this.parts.headGroup);

        // Head Main
        const headGeo = new THREE.BoxGeometry(1.0, 1.0, 1.0);
        const head = new THREE.Mesh(headGeo, this.materials.fur);
        head.castShadow = true;
        this.parts.headGroup.add(head);

        // Snout
        const snoutGeo = new THREE.BoxGeometry(0.5, 0.4, 0.5);
        this.parts.snout = new THREE.Mesh(snoutGeo, this.materials.belly);
        this.parts.snout.position.set(0, -0.2, 0.6);
        this.parts.headGroup.add(this.parts.snout);

        // Nose
        const noseGeo = new THREE.BoxGeometry(0.15, 0.1, 0.1);
        const nose = new THREE.Mesh(noseGeo, this.materials.nose);
        nose.position.set(0, 0.1, 0.3);
        this.parts.snout.add(nose);

        // Mouth Attachment Point (for ball)
        this.parts.mouth = new THREE.Group();
        this.parts.mouth.position.set(0, -0.2, 0.8);
        this.parts.headGroup.add(this.parts.mouth);

        // Ears (Rotatable)
        this.parts.ears = [];
        const earGeo = new THREE.BoxGeometry(0.2, 0.5, 0.3);

        const earL = new THREE.Mesh(earGeo, this.materials.furDark);
        earL.position.set(0.4, 0.4, 0);
        earL.rotation.z = -0.3;
        this.parts.headGroup.add(earL);
        this.parts.ears.push(earL);

        const earR = new THREE.Mesh(earGeo, this.materials.furDark);
        earR.position.set(-0.4, 0.4, 0);
        earR.rotation.z = 0.3;
        this.parts.headGroup.add(earR);
        this.parts.ears.push(earR);

        // Eyes
        const eyeGeo = new THREE.BoxGeometry(0.12, 0.12, 0.05);
        const eyeL = new THREE.Mesh(eyeGeo, this.materials.eye);
        eyeL.position.set(0.25, 0.15, 0.51);
        this.parts.headGroup.add(eyeL);
        const eyeR = new THREE.Mesh(eyeGeo, this.materials.eye);
        eyeR.position.set(-0.25, 0.15, 0.51);
        this.parts.headGroup.add(eyeR);

        // --- Legs (Articulated) ---
        const legGeo = new THREE.BoxGeometry(0.35, 1.2, 0.35);
        const legOffsets = [
            { x: 0.4, y: -0.4, z: 0.8 },  // Front L
            { x: -0.4, y: -0.4, z: 0.8 }, // Front R
            { x: 0.4, y: -0.4, z: -0.8 }, // Back L
            { x: -0.4, y: -0.4, z: -0.8 } // Back R
        ];

        legOffsets.forEach((pos, i) => {
            const pivot = new THREE.Group();
            pivot.position.set(pos.x, pos.y, pos.z);
            this.parts.bodyGroup.add(pivot);

            const leg = new THREE.Mesh(legGeo, this.materials.fur);
            leg.position.y = -0.6; // Shift geometry down so pivot is at top
            leg.castShadow = true;
            pivot.add(leg);

            this.parts.legs.push(pivot);
        });

        // --- Tail ---
        this.parts.tailPivot = new THREE.Group();
        this.parts.tailPivot.position.set(0, 0.4, -1.1);
        this.parts.bodyGroup.add(this.parts.tailPivot);

        const tailGeo = new THREE.BoxGeometry(0.2, 0.2, 0.8);
        this.parts.tail = new THREE.Mesh(tailGeo, this.materials.furDark);
        this.parts.tail.position.set(0, 0, -0.4);
        this.parts.tail.rotation.x = -0.4;
        this.parts.tailPivot.add(this.parts.tail);
    }

    update(dt) {
        this.globalTime += dt;
        this.stateTime += dt;
        const t = this.globalTime;

        // Base Idle Physics
        const breathe = Math.sin(t * 2) * 0.02;
        this.parts.bodyGroup.scale.set(1 + breathe, 1 + breathe, 1 + breathe);

        switch (this.state) {
            case 'idle':
                this.animIdle(t);
                break;
            case 'eating':
                this.animEating(t);
                break;
            case 'playing': // Original Zoomies behavior
                this.animPlaying(t);
                break;
            case 'fetching':
                this.animFetching(dt, t);
                break;
            case 'returning':
                this.animReturning(dt, t);
                break;
            case 'sleeping':
                this.animSleeping(t);
                break;
        }

        // Smooth transitions
        if (!['playing', 'fetching', 'returning', 'sleeping'].includes(this.state)) {
            this.group.position.lerp(new THREE.Vector3(0, 0, 0), dt * 2);
            this.group.rotation.x = THREE.MathUtils.lerp(this.group.rotation.x, 0, dt * 2);
            this.group.rotation.z = THREE.MathUtils.lerp(this.group.rotation.z, 0, dt * 2);
            this.group.rotation.y = THREE.MathUtils.lerp(this.group.rotation.y, 0, dt * 2);
        }
    }

    // --- Animations ---

    animIdle(t) {
        this.parts.headGroup.rotation.y = Math.sin(t * 0.5) * 0.2;
        this.parts.headGroup.rotation.x = Math.sin(t * 0.3) * 0.1;
        this.parts.tailPivot.rotation.y = Math.sin(t * 2) * 0.1;
        this.resetLegs();
    }

    animEating(t) {
        this.parts.headGroup.rotation.x = 0.8 + Math.sin(t * 15) * 0.1;
        this.parts.bodyGroup.rotation.x = 0.2;
        const chew = 1 + Math.sin(t * 20) * 0.2;
        this.parts.snout.scale.set(1, chew, 1);
        this.parts.tailPivot.rotation.y = Math.sin(t * 15) * 0.6;
        this.resetLegs();
        if (this.stateTime > 3.0) this.setAnimation('idle');
    }

    animPlaying(t) {
        // Zoomies!
        const speed = 4;
        const radius = 1.0;
        this.group.position.x = Math.sin(t * speed) * radius;
        this.group.position.z = Math.cos(t * speed) * radius * 0.5;
        this.group.position.y = Math.abs(Math.sin(t * speed * 2)) * 0.5;
        this.group.rotation.y = (t * speed) + Math.PI / 2;
        this.group.rotation.z = -0.2;

        this.runCycle(t * 15);

        if (this.stateTime > 4.0) this.setAnimation('idle');
    }

    animFetching(dt, t) {
        if (!this.ball) return;

        const target = this.ball.mesh.position;
        const dist = this.group.position.distanceTo(target);

        // Look at ball
        this.group.lookAt(target.x, this.group.position.y, target.z);

        // Run towards it
        if (dist > 1.0) {
            this.group.translateZ(dt * 4); // Speed
            this.runCycle(t * 20); // Fast run
        } else {
            // Pick up ball
            this.ball.isHeld = true;
            this.parts.mouth.add(this.ball.mesh);
            this.ball.mesh.position.set(0, 0, 0);
            this.setAnimation('returning');
        }
    }

    animReturning(dt, t) {
        const home = new THREE.Vector3(0, 0, 0);
        const dist = this.group.position.distanceTo(home);

        // Look home
        this.group.lookAt(home.x, this.group.position.y, home.z);

        if (dist > 0.5) {
            this.group.translateZ(dt * 3);
            this.runCycle(t * 15);
            // Happy tail while carrying
            this.parts.tailPivot.rotation.y = Math.sin(t * 15) * 0.4;
        } else {
            // Drop ball
            this.ball.isHeld = false;
            this.scene.add(this.ball.mesh); // Re-add to world
            this.ball.mesh.position.copy(this.parts.mouth.getWorldPosition(new THREE.Vector3()));
            this.ball.mesh.position.y = 0.15; // On floor

            this.setAnimation('idle'); // Mission complete
        }
    }

    animSleeping(t) {
        this.group.position.lerp(new THREE.Vector3(0, -0.8, 0), 0.05);
        this.group.rotation.z = THREE.MathUtils.lerp(this.group.rotation.z, 1.57, 0.05);
        this.group.rotation.x = THREE.MathUtils.lerp(this.group.rotation.x, 0.2, 0.05);
        this.parts.legs.forEach(leg => leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, 1.2, 0.05));

        // Snore
        const snore = Math.sin(t * 1.5) * 0.05;
        this.parts.bodyGroup.scale.set(1 + snore, 1 + snore, 1 + snore);

        if (this.stateTime > 5.0) {
            this.setAnimation('idle');
            this.group.position.set(0, 0, 0);
            this.group.rotation.set(0, 0, 0);
        }
    }

    runCycle(speed) {
        this.parts.legs[0].rotation.x = Math.sin(speed) * 0.8;
        this.parts.legs[1].rotation.x = Math.cos(speed) * 0.8;
        this.parts.legs[2].rotation.x = Math.cos(speed) * 0.8;
        this.parts.legs[3].rotation.x = Math.sin(speed) * 0.8;
    }

    resetLegs() {
        this.parts.legs.forEach(leg => {
            leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, 0, 0.1);
        });
    }

    setAnimation(state) {
        this.state = state;
        this.stateTime = 0;
    }
}

// Scene Setup
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf0f7ff);
scene.fog = new THREE.Fog(0xf0f7ff, 5, 20);

const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
camera.position.set(0, 6, 8); // Higher camera for game view
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0xffffff, 0.6);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
dirLight.position.set(5, 10, 5);
dirLight.castShadow = true;
scene.add(dirLight);

const floorGeo = new THREE.PlaneGeometry(20, 20);
const floorMat = new THREE.ShadowMaterial({ opacity: 0.1 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// Game Objects
const dog = new Dog3D(scene);
const ball = new Ball(scene);
dog.ball = ball;

// Raycasting for Game
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let gameActive = false;

// Input Handling
container.addEventListener('mousedown', (event) => {
    if (!gameActive) return;

    // Calculate mouse pos in normalized device coords
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(floor);

    if (intersects.length > 0) {
        const point = intersects[0].point;
        ball.throwAt(point);
        dog.setAnimation('fetching');
    }
});

// Animation Loop
const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();
    dog.update(dt);
    ball.update(dt);
    renderer.render(scene, camera);
}
animate();

// Resize
window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
});

// HTMX Events
document.body.addEventListener('htmx:afterRequest', (evt) => {
    const path = evt.detail.requestConfig.path;
    if (path.includes('feed')) {
        gameActive = false;
        dog.setAnimation('eating');
    }
    if (path.includes('play')) {
        gameActive = true;
        dog.setAnimation('playing'); // Initial Zoomie
        // Show tooltip or visual cue?
        // We'll trust the user to figure it out or see updated UI text
    }
    if (path.includes('sleep')) {
        gameActive = false;
        dog.setAnimation('sleeping');
    }
});
