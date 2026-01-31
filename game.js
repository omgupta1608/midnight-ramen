const COLORS = {
    nightTop: "#1b1d2b",
    nightBottom: "#0f111a",
    wood: "#3a2a20",
    woodDark: "#2a1e17",
    paper: "#e6ddcf",
    bowl: "#f2f2f2",
    broth: "#c79a5b",
    steam: "rgba(255,255,255,0.25)",
    lantern: "rgba(255,120,80,0.15)"
};



const bg = new Image();
bg.src = "assets/bg3.jpg";

let time = 0;

let petals = [];

const bellSound = new Audio("assets/sounds/doorbell.mp3");
bellSound.volume = 0.6;

function playDoorBell() {
    if (!Sound.started || Sound.muted) return;
    bellSound.currentTime = 0;
    bellSound.play().catch(() => { });
}

const Sound = {
    rain: new Audio("assets/sounds/rain.mp3"),
    shop: new Audio("assets/sounds/hum.mp3"),
    bg: new Audio("assets/sounds/bg.mp3"),
    convo: new Audio("assets/sounds/convo.mp3"),
    ramen: new Audio("assets/sounds/ramen.mp3"),
    eating: new Audio("assets/sounds/eating.mp3"),
    muted: true,
    started: false,

    init() {
        this.rain.loop = true;
        this.shop.loop = true;
        this.bg.loop = true;
        this.convo.loop = true;
        this.ramen.loop = true;
        this.eating.loop = true;

        this.rain.volume = 0;
        this.shop.volume = 0;
        this.bg.volume = 0;
        this.convo.volume = 0;
        this.ramen.volume = 0;
        this.eating.volume = 0;

    },

    start() {
        if (this.started) return;
        this.started = true;

        this.rain.play().catch(() => { });
        this.shop.play().catch(() => { });
        this.bg.play().catch(() => { });
        this.convo.play().catch(() => { });
        this.ramen.play().catch(() => { });
        this.eating.play().catch(() => { });
    }
};

Sound.init();

window.addEventListener("pointerdown", () => {
    Sound.start();
}, { once: true });


let t = 0;
function updateSound(dt) {
    if (Sound.muted) return
    t += dt;
    Sound.shop.volume = 0.22 + Math.sin(t * 0.3) * 0.03;
}

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = 960;
canvas.height = 540;

let servingComplete = false;

const WINDOW = {
    x: 80,
    y: 40,
    w: canvas.width - 160,
    h: 340
};





const ingredientIds = ["noodles", "egg", "meat", "tofu", "nori", "scallion"];

const ingredients = ingredientIds.map((id, i) => ({
    id,
    x: canvas.width / 2 - 200 + i * 80,
    y: canvas.height - 60
}));




let bowl = {
    x: canvas.width / 2,
    y: canvas.height - 130,
    radius: 50,
    contents: [],
};

let customer = null;
let dragging = null;


function rand(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}


function spawnCustomer() {
    const palette = [
        "#d8cfc4",
        "#c9d6c8",
        "#d6c9c9",
        "#c9cfd6",
        "#d6d1c9"
    ];

    const base = ["noodles"];
    const extras = ["egg", "meat", "tofu", "nori", "scallion"];

    const wants = [...base];
    const extraCount = Math.floor(Math.random() * 3);

    for (let i = 0; i < extraCount; i++) {
        const pick = rand(extras);
        if (!wants.includes(pick)) wants.push(pick);
    }

    const fromLeft = Math.random() > 0.5;

    const targetX =
        WINDOW.x + WINDOW.w / 2 +
        (Math.random() * 120 - 60); 

    customer = {
        x: fromLeft ? WINDOW.x - 80 : WINDOW.x + WINDOW.w + 80,
        y: WINDOW.y + WINDOW.h - 50,
        side: fromLeft ? "left" : "right",
        targetX,
        speed: 0.8,
        breatheOffset: Math.random() * Math.PI * 2,
        mood: "entering",   
        wants,
        bodyColor: palette[Math.floor(Math.random() * palette.length)],
        apronColor: "#eee"
    };

    playDoorBell();
}



spawnCustomer();


canvas.addEventListener("mousedown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    for (let ing of ingredients) {
        if (Math.hypot(mx - ing.x, my - ing.y) < 25) {
            dragging = { ...ing, mx, my };
            break;
        }
    }
});

canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const dx = mx - (canvas.width - 40);
    const dy = my - 30;

    if (dx * dx + dy * dy < 14 * 14) {
        Sound.muted = !Sound.muted;
        Sound.rain.volume = Sound.muted ? 0 : 0.3;
        Sound.shop.volume = Sound.muted ? 0 : 0.15;
        Sound.convo.volume = Sound.muted ? 0 : 0.15;
        Sound.bg.volume = Sound.muted ? 0 : 0.05;
        Sound.ramen.volume = Sound.muted ? 0 : 0.25;
        Sound.eating.volume = Sound.muted ? 0 : 0.15;
        bellSound.volume = Sound.muted ? 0 : 0.6;
    }
});


canvas.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const rect = canvas.getBoundingClientRect();
    dragging.mx = e.clientX - rect.left;
    dragging.my = e.clientY - rect.top;
});

canvas.addEventListener("mouseup", () => {
    if (!dragging) return;

    const d = Math.hypot(
        dragging.mx - bowl.x,
        dragging.my - bowl.y
    );

    if (d < bowl.radius && !bowl.contents.includes(dragging.id)) {
        bowl.contents.push(dragging.id);
        checkServe();
    }

    dragging = null;
});


function checkServe() {

    console.log(customer.wants, bowl.contents)
    const done = customer.wants.every(w =>
        bowl.contents.includes(w)
    );

    if (done) {
        customer.mood = "leaving";
        servingComplete = true;

        
        for (let i = 0; i < 25; i++) {
            steamParticles.push({
                x: bowl.x + Math.random() * 20 - 10,
                y: bowl.y,
                life: 1
            });
        }
    }

}
function drawCounterSurface() {
    ctx.fillStyle = "#3a2a20";
    ctx.fillRect(0, bowl.y + 20, canvas.width, canvas.height);
}

function drawVignette() {
    const g = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 200,
        canvas.width / 2, canvas.height / 2, 520
    );
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.35)");

    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}


function drawCounterEdge() {
    ctx.fillStyle = "#2a1e17";
    ctx.fillRect(0, bowl.y + 35, canvas.width, 10);
}


function drawWindowFrame() {
    ctx.strokeStyle = COLORS.wood;
    ctx.lineWidth = 12;
    ctx.strokeRect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h);
}


function drawBackground() {
    
    ctx.fillStyle = COLORS.woodDark;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    
    ctx.save();
    ctx.beginPath();
    ctx.rect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h);
    ctx.clip();

    
    if (bg.complete) {
        ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
    } else {
        const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
        g.addColorStop(0, COLORS.nightTop);
        g.addColorStop(1, COLORS.nightBottom);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    drawRain();
    drawPetals();

    
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.fillRect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h);

    ctx.restore();
}

function drawSoundToggle() {
    const x = canvas.width - 40;
    const y = 30;

    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#333";
    ctx.font = "14px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(Sound.muted ? "🔇" : "🔊", x, y);
}



function drawRain() {
    ctx.strokeStyle = "rgba(200,220,255,0.12)";
    ctx.lineWidth = 4;


    for (let i = 0; i < 120; i++) {
        const x = WINDOW.x + Math.random() * WINDOW.w;
        const y = WINDOW.y + Math.random() * WINDOW.h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 5, y + 15);
        ctx.stroke();
    }
}



function spawnPetal() {
    petals.push({
        x: Math.random() * canvas.width,
        y: -10,
        drift: Math.random() * 0.5 + 0.2,
        life: 1
    });
}

function drawPetals() {
    petals.forEach(p => {
        ctx.fillStyle = `rgba(255,200,210,${p.life})`;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 3, 2, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        p.y += p.drift;
        p.x += Math.sin(p.y * 0.02) * 0.3;
        p.life -= 0.001;
    });

    petals = petals.filter(p => p.life > 0);
}


function drawNoodles(x, y) {
    ctx.strokeStyle = "#f1d28a";
    ctx.lineWidth = 2;
    ctx.beginPath();

    for (let i = 0; i < 6; i++) {
        ctx.moveTo(x - 12, y - 6 + i * 3);
        ctx.quadraticCurveTo(x, y + i * 2, x + 12, y - 6 + i * 3);
    }

    ctx.stroke();
}

function drawEgg(x, y) {
    ctx.fillStyle = "#f7f3e8";
    ctx.beginPath();
    ctx.ellipse(x, y, 8, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e2b44a";
    ctx.beginPath();
    ctx.arc(x, y + 2, 4, 0, Math.PI * 2);
    ctx.fill();
}

function drawScallion(x, y) {
    ctx.strokeStyle = "#5c8f4e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 6, y);
    ctx.lineTo(x + 6, y);
    ctx.stroke();
}

function drawNori(x, y) {
    ctx.fillStyle = "#1e2b1f";
    ctx.fillRect(x - 8, y - 10, 16, 20);
}


function drawMeat(x, y) {
    ctx.fillStyle = "#9b4a3c";
    ctx.beginPath();
    ctx.ellipse(x, y, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.beginPath();
    ctx.ellipse(x + 4, y - 2, 4, 2, 0, 0, Math.PI * 2);
    ctx.fill();
}


function drawTofu(x, y) {
    ctx.fillStyle = "#f4f0e6";
    ctx.fillRect(x - 10, y - 10, 20, 20);

    ctx.strokeStyle = "#ddd6c8";
    ctx.strokeRect(x - 10, y - 10, 20, 20);
}


function drawBowl() {
    
    ctx.fillStyle = COLORS.bowl;
    ctx.beginPath();
    ctx.ellipse(bowl.x, bowl.y, 55, 40, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.ellipse(bowl.x, bowl.y + 30, 50, 10, 0, 0, Math.PI * 2);
    ctx.fill();


    
    ctx.fillStyle = COLORS.broth;
    ctx.beginPath();
    ctx.ellipse(bowl.x, bowl.y + 6, 40, 20, 0, 0, Math.PI * 2);
    ctx.fill();
}


let steamParticles = [];

function emitSteam() {
    steamParticles.push({
        x: bowl.x + (Math.random() * 20 - 10),
        y: bowl.y - 20,
        life: 1
    });
}

function drawSteam() {
    steamParticles.forEach(p => {
        ctx.fillStyle = `rgba(255,255,255,${p.life * 0.25})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 12, 0, Math.PI * 2);
        ctx.fill();
        p.y -= 0.3;
        p.life -= 0.005;
    });

    steamParticles = steamParticles.filter(p => p.life > 0);
}

function drawThoughtBubble(x, y, wants) {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.strokeStyle = "rgba(0,0,0,0.15)";
    ctx.lineWidth = 1;

    const width = wants.length * 26 + 20;

    ctx.beginPath();
    ctx.roundRect(x - width / 2, y - 40, width, 40, 12);
    ctx.fill();
    ctx.stroke();

    
    ctx.beginPath();
    ctx.arc(x - 10, y + 6, 6, 0, Math.PI * 2);
    ctx.arc(x - 20, y + 16, 4, 0, Math.PI * 2);
    ctx.fill();

    wants.forEach((w, i) => {
        ctx.save();
        ctx.translate(x - width / 2 + 16 + i * 26, y - 20);
        ctx.scale(0.7, 0.7);

        if (w === "noodles") drawNoodles(0, 0);
        if (w === "egg") drawEgg(0, 0);
        if (w === "meat") drawMeat(0, 0);
        if (w === "tofu") drawTofu(0, 0);
        if (w === "nori") drawNori(0, 0);
        if (w === "scallion") drawScallion(0, 0);

        ctx.restore();
    });
}



function drawIngredients() {
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ingredients.forEach(i => {
        ctx.beginPath();
        ctx.ellipse(i.x, i.y + 8, 14, 4, 0, 0, Math.PI * 2);
        ctx.fill();
    });
    ingredients.forEach(ing => {
        ctx.save();
        ctx.translate(ing.x, ing.y);

        
        const hover =
            dragging && dragging.id === ing.id ? -6 : 0;
        ctx.translate(0, hover);

        if (ing.id === "noodles") drawNoodles(0, 0);
        if (ing.id === "meat") drawMeat(0, 0);
        if (ing.id === "tofu") drawTofu(0, 0);
        if (ing.id === "egg") drawEgg(0, 0);
        if (ing.id === "nori") drawNori(0, 0);
        if (ing.id === "scallion") drawScallion(0, 0);


        ctx.restore();
    });
}

function updateCustomer() {
    if (!customer) return;

    if (customer.mood === "entering") {
        customer.x += customer.side === "left" ? 1 : -1;

        if (
            (customer.side === "left" && customer.x >= customer.targetX) ||
            (customer.side === "right" && customer.x <= customer.targetX)
        ) {
            customer.x = customer.targetX;
            customer.mood = "waiting";
        }
    }

    if (customer.mood === "leaving") {
        customer.x += customer.side === "left" ? -1 : 1;

        if (
            customer.x < WINDOW.x - 80 ||
            customer.x > WINDOW.x + WINDOW.w + 80
        ) {
            bowl.contents = [];
            customer = null;
            spawnCustomer();
            servingComplete = false;
        }
    }
}


function drawCustomer() {
    if (!customer) return;

    customer.breatheOffset += 0.03;
    const breathe = Math.sin(customer.breatheOffset) * 2;

    const cx = customer.x;
    const cy = customer.y + breathe;

    
    ctx.fillStyle = "rgba(0,0,0,0.15)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 38, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    
    ctx.fillStyle = customer.bodyColor;
    ctx.beginPath();
    ctx.roundRect(cx - 20, cy + 10, 40, 45, 8);
    ctx.fill();

    
    ctx.fillStyle = customer.apronColor;
    ctx.beginPath();
    ctx.roundRect(cx - 14, cy + 18, 28, 30, 6);
    ctx.fill();

    
    ctx.fillStyle = COLORS.paper;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fill();

    
    ctx.fillStyle = "#444";
    ctx.beginPath();
    ctx.arc(cx - 6, cy - 2, 2, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy - 2, 2, 0, Math.PI * 2);
    ctx.fill();

    if (customer.mood === "waiting") {
        drawThoughtBubble(cx + 60, cy - 20, customer.wants);
    }
}




function drawDragging() {
    if (!dragging) return;

    ctx.save();
    ctx.translate(dragging.mx, dragging.my);

    if (dragging.id === "noodles") drawNoodles(0, 0);
    if (dragging.id === "meat") drawMeat(0, 0);
    if (dragging.id === "tofu") drawTofu(0, 0);
    if (dragging.id === "egg") drawEgg(0, 0);
    if (dragging.id === "nori") drawNori(0, 0);
    if (dragging.id === "scallion") drawScallion(0, 0);


    ctx.restore();
}



function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();
    drawWindowFrame();

    drawVignette()

    
    drawBowl();
    drawCounterEdge();

    
    ctx.save();
    ctx.beginPath();
    ctx.rect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h);
    ctx.clip();
    drawCustomer();
    ctx.restore();

    drawIngredients();
    drawDragging();

    updateCustomer();

    if (!servingComplete && bowl.contents.length > 0) {
        emitSteam();
    }
    drawSteam();

    if (Math.random() < 0.03) spawnPetal();
    drawPetals();

    time += 0.01;

    updateSound(2)

    drawSoundToggle()
    requestAnimationFrame(loop);
}

loop();
