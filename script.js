// Cấu hình
const CONFIG = {
    password: "090211", // thay pass tại đây
    messages: [
        "Happy Birthday!",
        "Chúc mừng sinh nhật em!",
        "Luôn luôn xinh đẹp nhé!",
        "Mãi mãi tuổi 18!",
        "Dành cho em những điều tốt đẹp nhất..."
    ],
    images: [
        "assets/img1.jpg",
        "assets/img2.jpg",
        "assets/img3.jpg",
        "assets/img4.jpg",
        "assets/img5.jpg",
        "assets/img6.jpg"
    ]
};

// --- Password Logic ---
function checkPassword() {
    const input = document.getElementById('password-input').value;
    if (input === CONFIG.password) {
        document.getElementById('password-overlay').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('password-overlay').classList.add('hidden');
            document.getElementById('content').classList.remove('hidden');
            gsap.to('#content', { opacity: 1, duration: 2 });
            startAnimations();
        }, 500);
    } else {
        alert("Sai mật khẩu!");
    }
}

// --- Matrix Falling Numbers ---
const canvas = document.getElementById('matrix-canvas');
const ctx = canvas.getContext('2d');

function initMatrix() {
    function setCanvasSize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    setCanvasSize();
    window.addEventListener('resize', setCanvasSize);

    const letters = "0123456789";
    const fontSize = 18;
    let columns = canvas.width / fontSize;
    let drops = [];

    function initDrops() {
        columns = canvas.width / fontSize;
        drops = [];
        for (let i = 0; i < columns; i++) {
            drops[i] = Math.random() * -100; // Randomize start position
        }
    }
    initDrops();
    window.addEventListener('resize', initDrops);

    function draw() {
        requestAnimationFrame(draw);

        ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < drops.length; i++) {
            const text = letters.charAt(Math.floor(Math.random() * letters.length));

            // Randomly make some numbers white for that "glow" effect
            if (Math.random() > 0.95) {
                ctx.fillStyle = "#fff";
            } else {
                ctx.fillStyle = "#00ff00";
            }

            ctx.font = fontSize + "px monospace";
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);

            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i] += 0.5; // Slower, smoother drop
        }
    }

    draw();
}

// --- Morphing Text ---
function startMorphingText() {
    const elts = {
        text1: document.getElementById("text1"),
        text2: document.getElementById("text2")
    };

    const texts = CONFIG.messages;
    const morphTime = 1;
    const cooldownTime = 2.5;

    let textIndex = texts.length - 1;
    let time = new Date();
    let morph = 0;
    let cooldown = cooldownTime;

    elts.text1.textContent = texts[textIndex % texts.length];
    elts.text2.textContent = texts[(textIndex + 1) % texts.length];

    function doMorph() {
        morph += 0.01; // Increment morph instead of subtracting cooldown

        let fraction = morph / morphTime;

        if (fraction > 1) {
            cooldown = cooldownTime;
            fraction = 1;
        }

        setMorph(fraction);
    }

    function setMorph(fraction) {
        elts.text2.style.filter = `blur(${Math.min(8 / fraction - 8, 100)}px)`;
        elts.text2.style.opacity = `${Math.pow(fraction, 0.4) * 100}%`;

        fraction = 1 - fraction;
        elts.text1.style.filter = `blur(${Math.min(8 / fraction - 8, 100)}px)`;
        elts.text1.style.opacity = `${Math.pow(fraction, 0.4) * 100}%`;

        elts.text1.textContent = texts[textIndex % texts.length];
        elts.text2.textContent = texts[(textIndex + 1) % texts.length];
    }

    function doCooldown() {
        morph = 0;

        elts.text2.style.filter = "";
        elts.text2.style.opacity = "100%";

        elts.text1.style.filter = "";
        elts.text1.style.opacity = "0%";

        // Ensure text content is updated for the next cycle
        elts.text1.textContent = texts[textIndex % texts.length];
        elts.text2.textContent = texts[(textIndex + 1) % texts.length];
    }

    function animate() {
        requestAnimationFrame(animate);

        let newTime = new Date();
        let dt = (newTime - time) / 1000;
        time = newTime;

        cooldown -= dt;

        if (cooldown <= 0) {
            if (morph < morphTime) {
                doMorph();
            } else {
                textIndex++;
                doCooldown();
                cooldown = cooldownTime;
            }
        }
    }

    animate();
}

// --- Three.js 3D Gallery ---
function init3DGallery() {
    const container = document.getElementById('gallery-container');
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const radius = 5;
    const count = CONFIG.images.length;
    const group = new THREE.Group();

    CONFIG.images.forEach((imgSrc, i) => {
        const texture = new THREE.TextureLoader().load(imgSrc, undefined, undefined, (err) => {
            console.warn(`Could not load image at ${imgSrc}. Please ensure it exists in the assets folder.`);
            // Create a placeholder if image fails
            const canvas = document.createElement('canvas');
            canvas.width = 256;
            canvas.height = 341;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#222';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#0f0';
            ctx.font = '20px monospace';
            ctx.fillText('Ảnh ' + (i + 1), 50, 170);
            texture.image = canvas;
            texture.needsUpdate = true;
        });

        const geometry = new THREE.PlaneGeometry(3, 4);
        const material = new THREE.MeshBasicMaterial({
            map: texture,
            side: THREE.DoubleSide,
            transparent: true
        });
        const mesh = new THREE.Mesh(geometry, material);

        const angle = (i / count) * Math.PI * 2;
        mesh.position.x = Math.cos(angle) * radius;
        mesh.position.z = Math.sin(angle) * radius;
        mesh.rotation.y = -angle + Math.PI / 2;

        group.add(mesh);
    });

    scene.add(group);
    camera.position.z = 12;
    camera.position.y = 0;

    let targetRotation = 0;
    let mouseX = 0;
    let windowHalfX = window.innerWidth / 2;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX);
    });

    function animate() {
        requestAnimationFrame(animate);

        targetRotation = mouseX * 0.001;
        group.rotation.y += (targetRotation - group.rotation.y) * 0.05;

        // Always have a slight base rotation
        group.rotation.y += 0.002;

        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// --- Startup ---
function startAnimations() {
    startMorphingText();
    init3DGallery();
}

// Start matrix background immediately
initMatrix();

// Handle enter key for password
document.getElementById('password-input').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        checkPassword();
    }
});
