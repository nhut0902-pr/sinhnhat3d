// ==========================================
// 1. Password Verification Logic
// ==========================================
const passInput = document.getElementById('password-input');
const submitBtn = document.getElementById('submit-btn');
const passwordScreen = document.getElementById('password-screen');
const mainContent = document.getElementById('main-content');
const birthdaySong = document.getElementById('birthday-song');
const musicToggle = document.getElementById('music-toggle');

const correctPass = "090211";

submitBtn.addEventListener('click', () => {
    if (passInput.value === correctPass) {
        startBirthdayWeb();
    } else {
        alert("Mật khẩu chưa đúng rồi! Thử lại nhé.");
        passInput.value = "";
    }
});

passInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        submitBtn.click();
    }
});

function startBirthdayWeb() {
    passwordScreen.style.display = 'none';
    mainContent.style.display = 'block';

    // Auto-play music (browser permitting)
    birthdaySong.play().catch(e => console.log("Autoplay blocked, wait for user interaction."));

    initMatrixEffect();
    startMorphingText();
}

// Music toggle logic
musicToggle.addEventListener('click', () => {
    if (birthdaySong.paused) {
        birthdaySong.play();
        musicToggle.textContent = "🎵 Tắt Nhạc";
    } else {
        birthdaySong.pause();
        musicToggle.textContent = "🎵 Bật Nhạc";
    }
});

// ==========================================
// 2. Matrix Effect
// ==========================================
function initMatrixEffect() {
    const canvas = document.getElementById('matrix-canvas');
    const ctx = canvas.getContext('2d');

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const chars = "🎂🎈🎁✨🥳";
    const fontSize = 20;
    const columns = Math.floor(canvas.width / fontSize);
    const drops = [];
    for (let i = 0; i < columns; i++) {
        drops[i] = Math.random() * -100;
    }

    function draw() {
        ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.font = fontSize + "px Arial";
        ctx.fillStyle = "#FFD700"; // Gold color for birthday theme

        for (let i = 0; i < drops.length; i++) {
            const text = Array.from(chars)[Math.floor(Math.random() * Array.from(chars).length)];
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);

            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
    }
    setInterval(draw, 50);
}

// ==========================================
// 3. Smooth Morphing Text
// ==========================================
const elts = {
    text1: document.getElementById("text1"),
    text2: document.getElementById("text2")
};

const texts = [
    "CHÚC",
    "MỪNG",
    "SINH",
    "NHẬT",
    "VUI",
    "VẺ",
    "NHÉ",
    "CÔNG",
    "CHÚA",
    "CỦA",
    "TỚ",
    "🥳"
];

const morphTime = 1.5;
const cooldownTime = 0.5;

let textIndex = texts.length - 1;
let time = new Date();
let morph = 0;
let cooldown = cooldownTime;

elts.text1.textContent = texts[textIndex % texts.length];
elts.text2.textContent = texts[(textIndex + 1) % texts.length];

function doMorph() {
    morph -= cooldown;
    cooldown = 0;

    let s = morph / morphTime;

    if (s > 1) {
        cooldown = cooldownTime;
        s = 1;
    }

    setMorph(s);
}

function setMorph(s) {
    elts.text2.style.filter = `blur(${Math.min(8 / s - 8, 100)}px)`;
    elts.text2.style.opacity = `${Math.pow(s, 0.4) * 100}%`;

    s = 1 - s;
    elts.text1.style.filter = `blur(${Math.min(8 / s - 8, 100)}px)`;
    elts.text1.style.opacity = `${Math.pow(s, 0.4) * 100}%`;

    elts.text1.textContent = texts[textIndex % texts.length];
    elts.text2.textContent = texts[(textIndex + 1) % texts.length];
}

function doCooldown() {
    morph = 0;

    elts.text2.style.filter = "";
    elts.text2.style.opacity = "100%";

    elts.text1.style.filter = "";
    elts.text1.style.opacity = "0%";
}

function startMorphingText() {
    let animationFrame;
    let totalTransitions = 0;
    const maxTransitions = texts.length;

    function animate() {
        animationFrame = requestAnimationFrame(animate);

        let newTime = new Date();
        let shouldIncrementIndex = cooldown > 0;
        let dt = (newTime - time) / 1000;
        time = newTime;

        cooldown -= dt;

        if (cooldown <= 0) {
            if (shouldIncrementIndex) {
                textIndex++;
                totalTransitions++;
                if (totalTransitions >= maxTransitions) {
                    cancelAnimationFrame(animationFrame);
                    switchTo3DGallery();
                    return;
                }
            }
            doMorph();
        } else {
            doCooldown();
        }
    }
    animate();
}

// ==========================================
// 4. Three.js Gallery
// ==========================================
function switchTo3DGallery() {
    document.getElementById("threejs-container").style.display = "block";
    initThreeJSGallery();

    gsap.to("#text-stage", { opacity: 0, duration: 2, onComplete: () => {
        document.getElementById("text-stage").style.display = "none";
    }});

    gsap.to("#matrix-canvas", { opacity: 0.1, duration: 4 });
}

function createTextTexture(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(255, 215, 0, 0.8)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = 'Bold 50px Arial';
    ctx.fillStyle = 'black';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
    return new THREE.CanvasTexture(canvas);
}

function initThreeJSGallery() {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById("threejs-container").appendChild(renderer.domElement);

    const textureLoader = new THREE.TextureLoader();
    const images = Array.from({length: 10}, (_, i) => `assets/img${i+1}.jpg`);

    const group = new THREE.Group();
    scene.add(group);

    const totalImages = 40;
    for (let i = 0; i < totalImages; i++) {
        const containerGroup = new THREE.Group();

        const imgMaterial = new THREE.MeshBasicMaterial({
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0,
            color: 0x333333
        });

        textureLoader.load(images[i % images.length], (texture) => {
            imgMaterial.map = texture;
            imgMaterial.color.set(0xffffff);
            imgMaterial.needsUpdate = true;
            gsap.to(imgMaterial, { opacity: 1, duration: 1, delay: i * 0.1 });
        }, undefined, () => {
            gsap.to(imgMaterial, { opacity: 1, duration: 1, delay: i * 0.1 });
        });

        const imgGeo = new THREE.PlaneGeometry(4, 5);
        const imgMesh = new THREE.Mesh(imgGeo, imgMaterial);
        containerGroup.add(imgMesh);

        const labelMaterial = new THREE.MeshBasicMaterial({
            map: createTextTexture(`Happy Birthday ✨`),
            transparent: true,
            side: THREE.DoubleSide
        });
        const labelGeo = new THREE.PlaneGeometry(3, 0.75);
        const labelMesh = new THREE.Mesh(labelGeo, labelMaterial);
        labelMesh.position.y = -2.8;
        labelMesh.position.z = 0.01;
        containerGroup.add(labelMesh);

        const angle = i * 0.6;
        const radius = 10;
        const z = - (i * 5);

        containerGroup.position.set(
            Math.cos(angle) * radius,
            Math.sin(angle) * radius,
            z
        );

        containerGroup.lookAt(0, 0, z - 10);
        group.add(containerGroup);
    }

    camera.position.z = 10;

    function animate() {
        requestAnimationFrame(animate);
        group.rotation.z += 0.0015;
        camera.position.z -= 0.08;
        if (camera.position.z < - (totalImages * 5)) {
            camera.position.z = 10;
        }
        renderer.render(scene, camera);
    }

    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}
