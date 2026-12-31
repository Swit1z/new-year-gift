// 1. АВТО-МАСШТАБ ПОД ПОЛНУЮ ВЫСОТУ (ёлка + ствол + подарки = 980px)
function fitTreeToScreen() {
    const stage = document.querySelector(".stage");
    const tree = document.getElementById("tree");
    const isMobile = window.innerWidth <= 768;
    const padY = isMobile ? 8 : 14;
    const padX = isMobile ? 4 : 20;
    const scaleY = (stage.clientHeight - padY) / 980;
    const scaleX = (stage.clientWidth - padX) / 760;
    const scale = Math.min(scaleY, scaleX, 1.1);
    tree.style.transform = `scale(${scale})`;
}
window.addEventListener("resize", fitTreeToScreen);
fitTreeToScreen();

// 2. РИСУЕМ ВЫСОКУЮ ЕЛЬ СО СТВОЛОМ НА CANVAS (760x980)
function drawRealisticTree() {
    const canvas = document.getElementById("pineCanvas");
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;

    ctx.clearRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(cx, H * 0.48, 30, cx, H * 0.48, 380);
    glow.addColorStop(0, "rgba(40, 140, 70, 0.16)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    const trunkGrad = ctx.createLinearGradient(cx - 38, 0, cx + 38, 0);
    trunkGrad.addColorStop(0, "#241309");
    trunkGrad.addColorStop(0.35, "#4a2915");
    trunkGrad.addColorStop(0.7, "#361d0e");
    trunkGrad.addColorStop(1, "#1c0e06");

    ctx.fillStyle = trunkGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 30, 810);
    ctx.lineTo(cx + 30, 810);
    ctx.lineTo(cx + 42, 955);
    ctx.lineTo(cx - 42, 955);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(15, 7, 2, 0.55)";
    ctx.lineWidth = 2;
    for (let i = -24; i <= 24; i += 8) {
        ctx.beginPath();
        ctx.moveTo(cx + i, 825);
        ctx.quadraticCurveTo(cx + i * 1.15, 890, cx + i * 1.3, 952);
        ctx.stroke();
    }

    const floorShadow = ctx.createRadialGradient(cx, 958, 10, cx, 958, 260);
    floorShadow.addColorStop(0, "rgba(0, 0, 0, 0.75)");
    floorShadow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = floorShadow;
    ctx.beginPath();
    ctx.ellipse(cx, 958, 260, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    const deepShadow = ["#041409", "#071f0e", "#0b2e16"];
    const midGreens = ["#104220", "#16592b", "#1d7037"];
    const tipGreens = ["#268743", "#329e52", "#45b866", "#5cd17d"];

    function drawBranch(x, y, angle, length, layerDepth) {
        const endX = x + Math.sin(angle) * length;
        const endY = y + Math.cos(angle) * (length * 0.64);

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(
            (x + endX) / 2,
            (y + endY) / 2 + 5,
            endX,
            endY
        );
        ctx.strokeStyle = "#121c10";
        ctx.lineWidth = Math.max(1.3, length * 0.028);
        ctx.stroke();

        const steps = Math.floor(length * 0.45);
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const bx = x + (endX - x) * t;
            const by = y + (endY - y) * t + Math.sin(t * Math.PI) * 3.5;
            const needleLen = (1 - t * 0.32) * (14 + length * 0.085);

            let color;
            if (layerDepth === 0) {
                color = deepShadow[Math.floor(Math.random() * deepShadow.length)];
            } else if (t > 0.62 && layerDepth === 2) {
                color = tipGreens[Math.floor(Math.random() * tipGreens.length)];
            } else {
                color = midGreens[Math.floor(Math.random() * midGreens.length)];
            }

            ctx.strokeStyle = color;
            ctx.lineWidth = 1.4;

            [-1, 1].forEach(side => {
                const spread = angle + side * (0.46 + Math.random() * 0.32);
                const nx = bx + Math.sin(spread) * needleLen;
                const ny = by + Math.cos(spread) * (needleLen * 0.74);

                ctx.beginPath();
                ctx.moveTo(bx, by);
                ctx.lineTo(nx, ny);
                ctx.stroke();
            });
        }
    }

    for (let i = 0; i < 34; i++) {
        const topY = 18 + i * 2.3;
        const spread = (Math.random() - 0.5) * 0.68;
        drawBranch(cx, topY, spread, 24 + i * 0.95, 2);
    }

    for (let layer = 0; layer < 3; layer++) {
        const rows = layer === 0 ? 32 : 40;
        for (let r = 0; r < rows; r++) {
            const p = r / rows;
            const y = 70 + p * 745;
            const tierWave = 1 + Math.sin(p * Math.PI * 10) * 0.08;
            const maxRadius = (28 + Math.pow(p, 1.06) * 325) * tierWave;

            const count = Math.floor(5 + p * (layer === 0 ? 15 : 20));
            for (let b = 0; b < count; b++) {
                const ratio = count === 1 ? 0 : (b / (count - 1)) * 2 - 1;
                const jitterX = (Math.random() - 0.5) * 28;
                const jitterY = (Math.random() - 0.5) * 18;

                const startX = cx + ratio * (maxRadius * 0.42) + jitterX;
                const startY = y + jitterY;

                const angle = ratio * 1.18 + (Math.random() - 0.5) * 0.35;
                const branchLen = (40 + p * 92) * (0.85 + Math.random() * 0.35);

                drawBranch(startX, startY, angle, branchLen, layer);

                if (p > 0.2 && layer > 0 && Math.random() > 0.3) {
                    const midX = startX + Math.sin(angle) * (branchLen * 0.55);
                    const midY = startY + Math.cos(angle) * (branchLen * 0.35);
                    const subAngle = angle + (Math.random() > 0.5 ? 0.46 : -0.46);
                    drawBranch(midX, midY, subAngle, branchLen * 0.56, layer);
                }
            }
        }
    }
}

drawRealisticTree();

// 3. ВСЕ 13 ДАТ НА ЁЛКЕ
const memories = [
    { date: "01.06.2025", color: "gold",   top: "145px", left: "347px", image: "", caption: "Хотя мы тогда и не были знакомы, но твои милые глазки запомнились мне на всю жизнь ❤️" },
    { date: "11.04.2026", color: "red",    top: "265px", left: "275px", image: "11.04.2026.png", caption: "" },
    { date: "11.06.2026", color: "blue",   top: "275px", left: "420px", image: "11.06.2026.jpg", caption: "" },
    { date: "12.06.2026", color: "purple", top: "410px", left: "215px", image: "12.06.2026.jpg", caption: "" },
    { date: "25.06.2026", color: "gold",   top: "435px", left: "347px", image: "25.06.2026.png", caption: "" },
    { date: "31.07.2026", color: "red",    top: "410px", left: "480px", image: "31.07.2026.png", caption: "" },
    { date: "06.08.2026", color: "blue",   top: "575px", left: "165px", image: "06.08.2026.jpg", caption: "" },
    { date: "24.08.2026", color: "purple", top: "600px", left: "347px", image: "24.08.2026.jpg", caption: "" },
    { date: "19.09.2026", color: "gold",   top: "575px", left: "530px", image: "19.09.2026.jpg", caption: "" },
    { date: "30.09.2026", color: "red",    top: "735px", left: "120px", image: "30.09.2026.jpg", caption: "" },
    { date: "24.10.2026", color: "gold",   top: "765px", left: "270px", image: "24.10.2026.jpg", caption: "" },
    { date: "19.11.2026", color: "blue",   top: "765px", left: "425px", image: "19.11.2026.jpg", caption: "" },
    { date: "20.11.2026", color: "purple", top: "735px", left: "575px", image: "20.11.2026.jpg", caption: "" }
];

const tree = document.getElementById('tree');
const modal = document.getElementById('photoModal');
const modalDate = document.getElementById('modalDate');
const modalImg = document.getElementById('modalImg');
const closeModal = document.getElementById('closeModal');

memories.forEach(item => {
    const ornament = document.createElement('div');
    ornament.className = `ornament ${item.color}`;
    ornament.style.top = item.top;
    ornament.style.left = item.left;
    ornament.textContent = item.date;

    ornament.addEventListener('click', () => {
        const card = document.getElementById('polaroidCard');
        const tilt = (Math.random() * 5 - 2.5).toFixed(1) + 'deg';
        card.style.setProperty('--tilt', tilt);

        modalDate.textContent = `Помнишь ${item.date}?`;

        let subText = document.getElementById('modalSubtext');
        if (!subText) {
            subText = document.createElement('div');
            subText.id = 'modalSubtext';
            subText.className = 'falling-subtext';
            card.appendChild(subText);
        }

        if (item.image) {
            modalImg.style.display = 'block';
            modalImg.src = item.image;
            subText.style.display = 'none';
        } else {
            modalImg.style.display = 'none';
            modalImg.removeAttribute('src');
            subText.textContent = item.caption;
            subText.style.display = 'block';
        }

        modal.classList.remove('closing');
        modal.classList.add('active');
    });

    tree.appendChild(ornament);
});

function closePhotoCard() {
    modal.classList.add('closing');
    setTimeout(() => {
        modal.classList.remove('active', 'closing');
    }, 420);
}

modal.addEventListener('click', (e) => {
    if (e.target === modal) closePhotoCard();
});
// 4. ТЕКСТЫ ПИСЕМ ДЛЯ 3 ПОДАРКОВ ПОД ЁЛКОЙ
const lettersData = [
        {
        title: "Моему солнцу ❤️",
        text: "Солнце, этот год был очень сложным, но мы прошли всё вместе. В нём были непростые моменты и испытания, но рядом с тобой становилось тепло и спокойно даже в самые трудные дни.\n\nСпасибо тебе за твоё терпение, поддержку, за каждый прожитый вместе день и за все те воспоминания, которые теперь висят на этой ёлке. Я очень сильно тебя люблю и верю, что впереди нас ждёт самый счастливый, лёгкий и светлый год. ❤️"
    },
        {
        title: "О наших встречах ✨",
        text: "Каждая наша встреча и каждое событие очень важны для меня. В суете дней легко потерять счёт времени, но я хочу, чтобы в этом году именно эти тёплые моменты были первыми, о которых ты вспомнишь.\n\nПусть в новом году таких поводов для улыбок, спонтанных прогулок и долгих разговоров станет ещё больше, а наша история пополнится новыми счастливыми датами, которые мы будем бережно хранить. ✨❤️"
    },
    {
        title: "Секретный конверт 💌",
        text: "Пусть каждый день нового года будет наполнен маленькими чудесами, приятными сюрпризами и искренним счастьем.\n\nВерь в мечты — они обязательно сбудутся! ❤️"
    }
];

const envelopeModal = document.getElementById('envelopeModal');
const envelopeWrapper = document.getElementById('envelopeWrapper');
const envelopeHint = document.getElementById('envelopeHint');
const letterTitle = document.getElementById('letterTitle');
const letterBody = document.getElementById('letterBody');
const closeEnvelope = document.getElementById('closeEnvelope');

document.querySelectorAll('.gift').forEach(gift => {
    gift.addEventListener('click', () => {
        const idx = parseInt(gift.dataset.gift, 10);
        letterTitle.textContent = lettersData[idx].title;
        letterBody.textContent = lettersData[idx].text;

        envelopeWrapper.classList.remove('open');
        envelopeHint.textContent = "Нажми на конверт с сердцем, чтобы открыть";
        envelopeModal.classList.add('active');
    });
});

envelopeWrapper.addEventListener('click', () => {
    if (!envelopeWrapper.classList.contains('open')) {
        envelopeWrapper.classList.add('open');
        envelopeHint.textContent = "Нажми на крестик или пустое место, чтобы закрыть";
    }
});

function hideEnvelope() {
    envelopeModal.classList.remove('active');
    setTimeout(() => envelopeWrapper.classList.remove('open'), 300);
}

closeEnvelope.addEventListener('click', hideEnvelope);
envelopeModal.addEventListener('click', (e) => {
    if (e.target === envelopeModal) hideEnvelope();
});

// 5. ПАДАЮЩИЙ СНЕГ
function createSnowflake() {
    const snow = document.createElement('div');
    snow.className = 'snowflake';
    snow.textContent = '❄';
    snow.style.left = Math.random() * 100 + 'vw';
    snow.style.fontSize = (Math.random() * 12 + 10) + 'px';
    snow.style.animationDuration = (Math.random() * 5 + 5) + 's';
    document.body.appendChild(snow);

    setTimeout(() => snow.remove(), 10000);
}
setInterval(createSnowflake, window.innerWidth <= 768 ? 750 : 300);

// 6. ГЕНЕРАЦИЯ КРАСИВОЙ МНОГОСЛОЙНОЙ ГИРЛЯНДЫ
function buildBeautifulGarland() {
    const svg = document.getElementById("garlandSvg");
    if (!svg) return;
    const svgNS = "http://www." + "w3.org/2000/svg";

    const palette = [
        { id: "warm", core: "#fff8d6", body: "#ffca28", glow: "#ff9800" },
        { id: "ruby", core: "#ffe3e3", body: "#ff3d57", glow: "#d50000" },
        { id: "ice",  core: "#e0f7fa", body: "#29b6f6", glow: "#0288d1" },
        { id: "mint", core: "#e8f5e9", body: "#00e676", glow: "#00a152" },
        { id: "rose", core: "#fce4ec", body: "#ff6090", glow: "#c2185b" }
    ];

    // Создаём радиальные градиенты для мягкого светового ореола вокруг лампочек
    const defs = document.createElementNS(svgNS, "defs");
    palette.forEach(c => {
        const grad = document.createElementNS(svgNS, "radialGradient");
        grad.setAttribute("id", "halo-" + c.id);

        const s1 = document.createElementNS(svgNS, "stop");
        s1.setAttribute("offset", "0%");
        s1.setAttribute("stop-color", c.body);
        s1.setAttribute("stop-opacity", "0.85");

        const s2 = document.createElementNS(svgNS, "stop");
        s2.setAttribute("offset", "45%");
        s2.setAttribute("stop-color", c.glow);
        s2.setAttribute("stop-opacity", "0.35");

        const s3 = document.createElementNS(svgNS, "stop");
        s3.setAttribute("offset", "100%");
        s3.setAttribute("stop-color", c.glow);
        s3.setAttribute("stop-opacity", "0");

        grad.appendChild(s1);
        grad.appendChild(s2);
        grad.appendChild(s3);
        defs.appendChild(grad);
    });
    svg.appendChild(defs);

    // 6 ярусов провисающих нитей сверху вниз
    const tiers = [
        { x1: 325, y1: 112, x2: 435, y2: 124, sag: 26, count: 6 },
        { x1: 270, y1: 225, x2: 490, y2: 212, sag: 42, count: 8 },
        { x1: 215, y1: 342, x2: 545, y2: 358, sag: 54, count: 10 },
        { x1: 160, y1: 485, x2: 600, y2: 470, sag: 66, count: 12 },
        { x1: 110, y1: 632, x2: 650, y2: 648, sag: 78, count: 14 },
        { x1: 75,  y1: 775, x2: 685, y2: 762, sag: 85, count: 16 }
    ];

    tiers.forEach((tier, tIdx) => {
        const cx = (tier.x1 + tier.x2) / 2;
        const cy = (tier.y1 + tier.y2) / 2 + tier.sag;

        // Тёмно-зелёный провод гирлянды
        const wire = document.createElementNS(svgNS, "path");
        wire.setAttribute("d", `M ${tier.x1} ${tier.y1} Q ${cx} ${cy} ${tier.x2} ${tier.y2}`);
        wire.setAttribute("stroke", "#0b2412");
        wire.setAttribute("stroke-width", "2.4");
        wire.setAttribute("fill", "none");
        wire.setAttribute("opacity", "0.85");
        svg.appendChild(wire);

        // Расставляем лампочки вдоль кривой Безье
        for (let i = 0; i < tier.count; i++) {
            const t = (i + 0.5) / tier.count;
            const invT = 1 - t;

            // Координаты точки на кривой
            const bx = invT * invT * tier.x1 + 2 * invT * t * cx + t * t * tier.x2;
            const by = invT * invT * tier.y1 + 2 * invT * t * cy + t * t * tier.y2;

            // Лёгкий естественный наклон лампочки
            const tilt = (t - 0.5) * 28 + (i % 2 === 0 ? 8 : -8);
            const color = palette[(i + tIdx * 2) % palette.length];
            const delay = ((i * 0.37 + tIdx * 0.5) % 2.4).toFixed(2) + "s";

            // 1. Большой мягкий ореол света
            const halo = document.createElementNS(svgNS, "circle");
            halo.setAttribute("cx", bx);
            halo.setAttribute("cy", by + 7);
            halo.setAttribute("r", "22");
            halo.setAttribute("fill", `url(#halo-${color.id})`);
            halo.setAttribute("class", "garland-halo");
            halo.style.animationDelay = delay;
            svg.appendChild(halo);

            // Группа для цоколя и колбы лампочки
            const bulbGroup = document.createElementNS(svgNS, "g");
            bulbGroup.setAttribute("transform", `translate(${bx}, ${by}) rotate(${tilt})`);
            bulbGroup.setAttribute("class", "garland-bulb");
            bulbGroup.style.animationDelay = delay;

            // 2. Цоколь лампочки
            const socket = document.createElementNS(svgNS, "rect");
            socket.setAttribute("x", "-2.2");
            socket.setAttribute("y", "-1");
            socket.setAttribute("width", "4.4");
            socket.setAttribute("height", "4.5");
            socket.setAttribute("rx", "1");
            socket.setAttribute("fill", "#1a3320");
            bulbGroup.appendChild(socket);

            // 3. Цветная стеклянная колба
            const glass = document.createElementNS(svgNS, "ellipse");
            glass.setAttribute("cx", "0");
            glass.setAttribute("cy", "7.5");
            glass.setAttribute("rx", "4.2");
            glass.setAttribute("ry", "6.2");
            glass.setAttribute("fill", color.body);
            bulbGroup.appendChild(glass);

            // 4. Яркая нить накаливания внутри
            const filament = document.createElementNS(svgNS, "ellipse");
            filament.setAttribute("cx", "0");
            filament.setAttribute("cy", "7");
            filament.setAttribute("rx", "1.8");
            filament.setAttribute("ry", "3.2");
            filament.setAttribute("fill", color.core);
            bulbGroup.appendChild(filament);

            svg.appendChild(bulbGroup);
        }
    });
}

buildBeautifulGarland();


// 7. ЗВУКОВОЙ ДВИЖОК (Web Audio API — без внешних файлов)
const SoundFX = {
    ctx: null,
    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
        }
        if (this.ctx.state === "suspended") {
            this.ctx.resume();
        }
    },
    playFuse(duration = 0.75) {
        if (!this.ctx) return;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * (Math.random() > 0.3 ? 0.5 : 1);
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 3200;
        filter.Q.value = 1.5;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start();
    },
    playLaunch(delay = 0) {
        if (!this.ctx) return;
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(1150, now + 1.35);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 1.5);
    },
    playExplosion(delay = 0, power = 1) {
        if (!this.ctx) return;
        const now = this.ctx.currentTime + delay;

        const subOsc = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        subOsc.type = "triangle";
        subOsc.frequency.setValueAtTime(115 * power, now);
        subOsc.frequency.exponentialRampToValueAtTime(28, now + 0.65);

        subGain.gain.setValueAtTime(0.55 * power, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

        subOsc.connect(subGain);
        subGain.connect(this.ctx.destination);
        subOsc.start(now);
        subOsc.stop(now + 0.8);

        const dur = 1.4;
        const bufSize = this.ctx.sampleRate * dur;
        const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
            const crackle = Math.random() > 0.96 ? 1.8 : 1;
            data[i] = (Math.random() * 2 - 1) * crackle;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buf;

        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1800, now);
        filter.frequency.exponentialRampToValueAtTime(220, now + dur);

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.42 * power, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.ctx.destination);
        noise.start(now);
    }
};


// 8. СЦЕНАРИЙ ВСТУПЛЕНИЯ: КНОПКА -> 3D-КОРОБКА -> ПОЛЁТ -> ТОЧЕЧНЫЙ САЛЮТ -> ЁЛКА
(function initFireworksIntro() {
    document.body.classList.add("intro-active");

    const introOverlay = document.getElementById("introOverlay");
    const startBtn = document.getElementById("startBtn");
    const boxStage = document.getElementById("fireworkBoxStage");
    const fireworkBox = document.getElementById("fireworkBox");
    const fuseSpark = document.getElementById("fuseSpark");
    const boxHint = document.getElementById("boxHint");
    const canvas = document.getElementById("fireworksCanvas");
    const ctx = canvas.getContext("2d");

    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    window.addEventListener("resize", () => {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    });

    startBtn.addEventListener("click", () => {
        SoundFX.init();
        startBtn.classList.add("fade-out");
        setTimeout(() => {
            startBtn.style.display = "none";
            boxStage.classList.add("visible");
        }, 350);
    });

    let launched = false;

    fireworkBox.addEventListener("click", () => {
        if (launched) return;
        launched = true;
        SoundFX.init();

        fuseSpark.classList.add("burning");
        SoundFX.playFuse(0.75);
        boxHint.textContent = "Фитиль горит... Взлетаем! 🚀";

        setTimeout(() => {
            boxStage.classList.add("fly-away");
            SoundFX.playLaunch(0);
            SoundFX.playLaunch(0.2);
            SoundFX.playLaunch(0.4);
            startFlightAndFireworks();
        }, 720);
    });

    function startFlightAndFireworks() {
        let phase = "ascent";
        let phaseTime = 0;
        let lastTime = performance.now();

        const streaks = Array.from({ length: 70 }, () => ({
            x: Math.random() * W,
            y: Math.random() * H,
            len: 14 + Math.random() * 28,
            speed: 650 + Math.random() * 750,
            alpha: 0.25 + Math.random() * 0.6
        }));

        const rockets = [
            { x: W * 0.34, y: H * 0.76, vx: -18, vy: -95,  color: "#ff6b35", trail: [] },
            { x: W * 0.45, y: H * 0.68, vx: -5,  vy: -112, color: "#00f5d4", trail: [] },
            { x: W * 0.55, y: H * 0.70, vx: 6,   vy: -108, color: "#00ff87", trail: [] },
            { x: W * 0.66, y: H * 0.75, vx: 20,  vy: -92,  color: "#ff2a55", trail: [] }
        ];

        const bursts = [];
        const palettes = [
            { head: "#fff3e0", dot: "#ff6d3a" }, // Оранжево-коралловый (как слева на фото)
            { head: "#e0ffff", dot: "#00e5ff" }, // Ярко-бирюзовый (как справа на фото)
            { head: "#e8fff0", dot: "#00e676" }, // Изумрудно-зелёный
            { head: "#ffe6eb", dot: "#ff2a55" }, // Ало-рубиновый
            { head: "#fffbe0", dot: "#ffd700" }  // Золотой
        ];

        // Создаём салют из радиальных точечных лучей (как на референсе)
        function createDottedFirework(x, y, paletteIdx, scale = 1) {
            const pal = palettes[paletteIdx % palettes.length];
            const isMobileDevice = window.innerWidth <= 768; const rayCount = Math.floor((isMobileDevice ? 36 : 68) * scale);
            const rays = [];

            for (let i = 0; i < rayCount; i++) {
                const baseAngle = (Math.PI * 2 * i) / rayCount + (Math.random() - 0.5) * 0.04;
                const speed = (240 + Math.random() * 230) * scale;
                rays.push({
                    x,
                    y,
                    vx: Math.cos(baseAngle) * speed,
                    vy: Math.sin(baseAngle) * speed,
                    history: [{ x, y }],
                    sampleTimer: 0
                });
            }

            bursts.push({
                rays,
                headColor: pal.head,
                dotColor: pal.dot,
                alpha: 1,
                decay: 0.28,
                scale
            });
        }

        function animate(now) {
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            phaseTime += dt;

            ctx.clearRect(0, 0, W, H);
            ctx.fillStyle = "rgba(6, 9, 13, 0.88)";
            ctx.fillRect(0, 0, W, H);

            // Полосы скорости при полёте вверх и спуске вниз
            if (phase === "ascent" || phase === "descent") {
                const dir = phase === "ascent" ? 1 : -1;
                const speedMult = phase === "ascent"
                    ? Math.sin(Math.min(1, phaseTime / 1.85) * Math.PI * 0.85 + 0.2)
                    : Math.sin(Math.min(1, phaseTime / 1.6) * Math.PI);

                streaks.forEach(s => {
                    s.y += dir * s.speed * speedMult * dt;
                    if (s.y > H + 40) { s.y = -30; s.x = Math.random() * W; }
                    if (s.y < -40) { s.y = H + 30; s.x = Math.random() * W; }

                    ctx.strokeStyle = `rgba(255, 255, 255, ${s.alpha * speedMult})`;
                    ctx.lineWidth = 1.6;
                    ctx.beginPath();
                    ctx.moveTo(s.x, s.y);
                    ctx.lineTo(s.x, s.y - dir * s.len * speedMult);
                    ctx.stroke();
                });
            }

            // Фаза 1: Полёт вверх вместе с ракетами (точечный хвост как в углу фото)
            if (phase === "ascent") {
                rockets.forEach(r => {
                    r.x += r.vx * dt;
                    r.y += r.vy * dt;
                    r.trail.push({ x: r.x, y: r.y });
                    if (r.trail.length > 14) r.trail.shift();

                    r.trail.forEach((pt, idx) => {
                        const ratio = (idx + 1) / r.trail.length;
                        ctx.globalAlpha = ratio;
                        ctx.fillStyle = idx === r.trail.length - 1 ? "#ffffff" : r.color;
                        ctx.beginPath();
                        ctx.arc(pt.x, pt.y + (r.trail.length - idx) * 5, 2 + ratio * 3, 0, Math.PI * 2);
                        ctx.fill();
                    });
                    ctx.globalAlpha = 1;
                });

                if (phaseTime >= 1.85) {
                    phase = "explode";
                    phaseTime = 0;

                    rockets.forEach((r, idx) => {
                        setTimeout(() => {
                            createDottedFirework(r.x, r.y, idx, 1.35);
                            SoundFX.playExplosion(0, 0.95);
                        }, idx * 220);
                    });

                    setTimeout(() => {
                        createDottedFirework(W * 0.26, H * 0.36, 0, 1.55);
                        SoundFX.playExplosion(0, 1.05);
                    }, 950);

                    setTimeout(() => {
                        createDottedFirework(W * 0.74, H * 0.34, 1, 1.55);
                        SoundFX.playExplosion(0, 1.05);
                    }, 1350);

                    setTimeout(() => {
                        createDottedFirework(W * 0.50, H * 0.30, 2, 1.75);
                        SoundFX.playExplosion(0, 1.2);
                    }, 1850);
                }
            }
            // Фаза 2: Салют в небе
            else if (phase === "explode") {
                if (phaseTime >= 3.3) {
                    phase = "descent";
                    phaseTime = 0;
                    document.body.classList.remove("intro-active");
                }
            }
            // Фаза 3: Плавный спуск к ёлке
            else if (phase === "descent") {
                if (phaseTime >= 1.55) {
                    introOverlay.classList.add("hidden");
                    setTimeout(() => introOverlay.remove(), 1000);
                    return;
                }
            }

            // Отрисовка радиальных точечных лучей
            ctx.globalCompositeOperation = "lighter";
            for (let b = bursts.length - 1; b >= 0; b--) {
                const burst = bursts[b];
                burst.alpha -= burst.decay * dt;

                if (burst.alpha <= 0) {
                    bursts.splice(b, 1);
                    continue;
                }

                burst.rays.forEach(ray => {
                    ray.x += ray.vx * dt;
                    ray.y += ray.vy * dt;
                    ray.vy += 68 * dt; // плавный изгиб лучей вниз
                    ray.vx *= 0.972;
                    ray.vy *= 0.972;

                    // Сохраняем точки вдоль траектории луча с равным шагом
                    ray.sampleTimer += dt;
                    if (ray.sampleTimer >= 0.022) {
                        ray.sampleTimer = 0;
                        ray.history.push({ x: ray.x, y: ray.y });
                        const maxHist = window.innerWidth <= 768 ? 14 : 26; if (ray.history.length > maxHist) ray.history.shift();
                    }

                    // Рисуем цепочку точек от основания луча к яркой головке
                    const len = ray.history.length;
                    for (let k = 0; k < len; k++) {
                        const pt = ray.history[k];
                        const progress = (k + 1) / len;
                        const isHead = k === len - 1;

                        ctx.globalAlpha = Math.max(0, burst.alpha * Math.pow(progress, 1.35));
                        ctx.fillStyle = isHead ? burst.headColor : burst.dotColor;

                        const radius = (isHead ? 4.8 : 1.5 + progress * 2.5) * burst.scale;
                        ctx.beginPath();
                        ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
                        ctx.fill();
                    }
                });
            }
            ctx.globalCompositeOperation = "source-over";
            ctx.globalAlpha = 1;

            requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
    }
})();






// 9. ДОПОЛНИТЕЛЬНЫЕ ДЕКОРАТИВНЫЕ УКРАШЕНИЯ НА СВОБОДНЫХ ВЕТКАХ
function addExtraDecorations() {
    const treeEl = document.getElementById("tree");
    if (!treeEl) return;

    const decors = [
        // Верхний ярус
        { type: "star",   top: "95px",  left: "368px" },
        { type: "bauble", top: "130px", left: "312px", color: "red" },
        { type: "bauble", top: "135px", left: "425px", color: "blue" },
        { type: "flake",  top: "198px", left: "368px" },

        // Второй ярус
        { type: "star",   top: "235px", left: "242px" },
        { type: "bauble", top: "245px", left: "368px", color: "gold" },
        { type: "star",   top: "235px", left: "495px" },
        { type: "bauble", top: "335px", left: "225px", color: "gold" },
        { type: "flake",  top: "345px", left: "320px" },
        { type: "flake",  top: "345px", left: "418px" },
        { type: "bauble", top: "335px", left: "515px", color: "purple" },

        // Третий ярус
        { type: "star",   top: "390px", left: "172px" },
        { type: "bauble", top: "485px", left: "272px", color: "blue" },
        { type: "bauble", top: "485px", left: "465px", color: "gold" },
        { type: "star",   top: "390px", left: "565px" },

        // Четвёртый ярус
        { type: "flake",  top: "525px", left: "135px" },
        { type: "bauble", top: "535px", left: "245px", color: "red" },
        { type: "star",   top: "530px", left: "368px" },
        { type: "bauble", top: "535px", left: "495px", color: "purple" },
        { type: "flake",  top: "525px", left: "602px" },

        // Нижний ярус
        { type: "bauble", top: "665px", left: "115px", color: "gold" },
        { type: "star",   top: "680px", left: "215px" },
        { type: "bauble", top: "685px", left: "368px", color: "red" },
        { type: "star",   top: "680px", left: "520px" },
        { type: "bauble", top: "665px", left: "620px", color: "blue" },
        { type: "flake",  top: "805px", left: "195px" },
        { type: "star",   top: "815px", left: "368px" },
        { type: "flake",  top: "805px", left: "545px" }
    ];

    decors.forEach((d, idx) => {
        const el = document.createElement("div");
        el.style.top = d.top;
        el.style.left = d.left;

        if (d.type === "bauble") {
            el.className = `mini-decor mini-bauble ${d.color}`;
        } else if (d.type === "star") {
            el.className = "mini-decor mini-star";
            el.textContent = "✦";
            el.style.animationDelay = (idx * 0.25) + "s";
        } else {
            el.className = "mini-decor mini-flake";
            el.textContent = "❄";
        }

        treeEl.appendChild(el);
    });
}

addExtraDecorations();





// ПРИНУДИТЕЛЬНОЕ ОБНОВЛЕНИЕ ШАРОВ И ФОТО
(function fixMemories() {
    const fixedList = [
        { date: "01.06.2025", image: "", caption: "Хотя мы тогда и не были знакомы, но твои милые глазки запомнились мне на всю жизнь ❤️" },
        { date: "11.04.2026", image: "11.04.2026.png", caption: "" },
        { date: "11.06.2026", image: "11.06.2026.jpg", caption: "" },
        { date: "12.06.2026", image: "12.06.2026.jpg", caption: "" },
        { date: "25.06.2026", image: "25.06.2026.png", caption: "" },
        { date: "31.07.2026", image: "31.07.2026.png", caption: "" },
        { date: "06.08.2026", image: "06.08.2026.jpg", caption: "" },
        { date: "24.08.2026", image: "24.08.2026.jpg", caption: "" },
        { date: "19.09.2026", image: "19.09.2026.jpg", caption: "" },
        { date: "30.09.2026", image: "30.09.2026.jpg", caption: "" },
        { date: "24.10.2026", image: "24.10.2026.jpg", caption: "" },
        { date: "19.11.2026", image: "19.11.2026.jpg", caption: "" },
        { date: "20.11.2026", image: "20.11.2026.jpg", caption: "" }
    ];

    const m = document.getElementById('photoModal');
    const mDate = document.getElementById('modalDate');
    const mImg = document.getElementById('modalImg');
    const card = document.getElementById('polaroidCard');

    document.querySelectorAll('.ornament').forEach((el, idx) => {
        const clone = el.cloneNode(true);
        el.parentNode.replaceChild(clone, el);
        const item = fixedList[idx];
        if (!item) return;

        clone.addEventListener('click', () => {
            const tilt = (Math.random() * 5 - 2.5).toFixed(1) + 'deg';
            card.style.setProperty('--tilt', tilt);
            mDate.textContent = `Помнишь ${item.date}?`;

            let subText = document.getElementById('modalSubtext');
            if (!subText) {
                subText = document.createElement('div');
                subText.id = 'modalSubtext';
                subText.className = 'falling-subtext';
                card.appendChild(subText);
            }

            if (item.image) {
                mImg.style.display = 'block';
                mImg.src = item.image;
                subText.style.display = 'none';
            } else {
                mImg.style.display = 'none';
                mImg.removeAttribute('src');
                subText.textContent = item.caption;
                subText.style.display = 'block';
            }

            m.classList.remove('closing');
            m.classList.add('active');
        });
    });
})();

// ОБНОВЛЕНИЕ ШАРОВ И ФОТОГРАФИЙ
(function() {
    const fixedList = [
        { date: "01.06.2025", image: "", caption: "Хотя мы тогда и не были знакомы, но твои милые глазки запомнились мне на всю жизнь ❤️" },
        { date: "11.04.2026", image: "11.04.2026.png", caption: "" },
        { date: "11.06.2026", image: "11.06.2026.jpg", caption: "" },
        { date: "12.06.2026", image: "12.06.2026.jpg", caption: "" },
        { date: "25.06.2026", image: "25.06.2026.png", caption: "" },
        { date: "31.07.2026", image: "31.07.2026.png", caption: "" },
        { date: "06.08.2026", image: "06.08.2026.jpg", caption: "" },
        { date: "24.08.2026", image: "24.08.2026.jpg", caption: "" },
        { date: "19.09.2026", image: "19.09.2026.jpg", caption: "" },
        { date: "30.09.2026", image: "30.09.2026.jpg", caption: "" },
        { date: "24.10.2026", image: "24.10.2026.jpg", caption: "" },
        { date: "19.11.2026", image: "19.11.2026.jpg", caption: "" },
        { date: "20.11.2026", image: "20.11.2026.jpg", caption: "" }
    ];

    const m = document.getElementById('photoModal');
    const mDate = document.getElementById('modalDate');
    const mImg = document.getElementById('modalImg');
    const card = document.getElementById('polaroidCard');

    document.querySelectorAll('.ornament').forEach((el, idx) => {
        const clone = el.cloneNode(true);
        el.parentNode.replaceChild(clone, el);
        const item = fixedList[idx];
        if (!item) return;

        clone.addEventListener('click', () => {
            const tilt = (Math.random() * 5 - 2.5).toFixed(1) + 'deg';
            card.style.setProperty('--tilt', tilt);
            mDate.textContent = `Помнишь ${item.date}?`;

            let subText = document.getElementById('modalSubtext');
            if (!subText) {
                subText = document.createElement('div');
                subText.id = 'modalSubtext';
                subText.className = 'falling-subtext';
                card.appendChild(subText);
            }

            if (item.image) {
                mImg.style.display = 'block';
                mImg.src = item.image;
                subText.style.display = 'none';
            } else {
                mImg.style.display = 'none';
                mImg.removeAttribute('src');
                subText.textContent = item.caption;
                subText.style.display = 'block';
            }

            m.classList.remove('closing');
            m.classList.add('active');
        });
    });
})();


// ОПТИМИЗАЦИЯ ОТКРЫТИЯ ФОТО НА ТЕЛЕФОНЕ
(function optimizePhotoModal() {
    const m = document.getElementById('photoModal');
    const mImg = document.getElementById('modalImg');
    if (!m || !mImg) return;

    mImg.decoding = "async";

    const observer = new MutationObserver(() => {
        if (m.classList.contains('active')) {
            document.body.classList.add('modal-open');
        } else {
            document.body.classList.remove('modal-open');
        }
    });
    observer.observe(m, { attributes: true, attributeFilter: ['class'] });
})();

// УБИРАЕМ ТОРМОЗА ОТ DOM-СНЕЖИНОК И ДЕКОДИРОВАНИЯ ФОТО НА ТЕЛЕФОНЕ
(function superMobileBoost() {
    if (window.innerWidth > 768) return;

    // 1. Очищаем лишние DOM-снежинки после завершения салюта, чтобы телефон не тратил память
    const checkIntro = setInterval(() => {
        if (!document.body.classList.contains('intro-active')) {
            clearInterval(checkIntro);
            // Останавливаем создание новых тяжёлых DOM-снежинок на телефоне
            let id = window.setInterval(() => {}, 0);
            while (id--) { window.clearInterval(id); }
            document.querySelectorAll('.snowflake').forEach(s => s.remove());
        }
    }, 500);

    // 2. Плавное падение фото только после декодирования картинки браузером
    const m = document.getElementById('photoModal');
    const mImg = document.getElementById('modalImg');
    if (m && mImg) {
        const origSetAttribute = mImg.setAttribute.bind(mImg);
        mImg.addEventListener('load', () => {
            if (mImg.decode) {
                mImg.decode().catch(() => {});
            }
        });
    }
})();

// КОНВЕРТАЦИЯ CANVAS ЁЛКИ В ЛЁГКУЮ СТАТИЧНУЮ КАРТИНКУ (УБИРАЕТ ЛАГИ НА ТЕЛЕФОНЕ)
(function optimizeTreeCanvasToImage() {
    const canvas = document.getElementById("pineCanvas");
    if (!canvas) return;

    const img = document.createElement("img");
    img.src = canvas.toDataURL("image/png");
    img.alt = "Новогодняя ёлка";
    img.style.width = "760px";
    img.style.height = "980px";
    img.style.pointerEvents = "none";
    img.style.userSelect = "none";

    canvas.parentNode.replaceChild(img, canvas);

    // На телефоне убираем 60 тяжёлых радиальных SVG-градиентов ореолов
    if (window.innerWidth <= 768) {
        document.querySelectorAll(".garland-halo, .star-halo").forEach(el => el.remove());
    }
})();

// 10. ВОЗВРАЩАЕМ ПЛАВНЫЙ GPU-СНЕГ (БЕЗ ЛАГОВ НА ТЕЛЕФОНЕ) + ОТСЛЕЖИВАНИЕ ПРОГРЕССА + ВОЛНИСТАЯ ГИРЛЯНДА
(function initTimelineAndSnow() {
    // А) Создаём лёгкий слой GPU-снежинок (работает плавно даже на слабых телефонах)
    document.querySelectorAll('.snowflake').forEach(s => s.remove());
    const snowLayer = document.createElement('div');
    snowLayer.className = 'gpu-snow-layer';
    const flakeCount = window.innerWidth <= 768 ? 22 : 42;

    for (let i = 0; i < flakeCount; i++) {
        const flake = document.createElement('div');
        flake.className = 'gpu-flake';
        flake.textContent = '❄';
        flake.style.left = (Math.random() * 98) + 'vw';
        flake.style.fontSize = (10 + Math.random() * 12) + 'px';
        flake.style.opacity = (0.35 + Math.random() * 0.5).toFixed(2);
        flake.style.setProperty('--drift', ((Math.random() - 0.5) * 60).toFixed(0) + 'px');
        flake.style.animationDuration = (6 + Math.random() * 7).toFixed(1) + 's';
        flake.style.animationDelay = (-Math.random() * 10).toFixed(1) + 's';
        snowLayer.appendChild(flake);
    }
    document.body.appendChild(snowLayer);

    // Б) Данные для нижней гирлянды (Меняй тексты под себя здесь!)
    const timelineData = [
        { date: "01.06.2025", image: "", text: "Хотя мы тогда и не были знакомы, но твои милые глазки запомнились мне на всю жизнь ❤️" },
        { date: "11.04.2026", image: "11.04.2026.png", text: "Тот самый день, с которого началось столько всего тёплого и важного для нас ✨" },
        { date: "11.06.2026", image: "11.06.2026.jpg", text: "Мгновение, которое хочется пересматривать снова и снова с улыбкой ❤️" },
        { date: "12.06.2026", image: "12.06.2026.jpg", text: "Рядом с тобой даже самый обычный день превращается в маленький праздник 🌟" },
        { date: "25.06.2026", image: "25.06.2026.png", text: "Летнее тепло, твоя улыбка и чувство, что всё вокруг на своих местах ✨" },
        { date: "31.07.2026", image: "31.07.2026.png", text: "Ещё одна яркая страница нашего лета, которую я буду бережно хранить 💛" },
        { date: "06.08.2026", image: "06.08.2026.jpg", text: "Спасибо за каждую минуту, проведённую вместе, и за твоё тепло ❤️" },
        { date: "24.08.2026", image: "24.08.2026.jpg", text: "Момент, когда понимаешь, как же здорово просто быть рядом ✨" },
        { date: "19.09.2026", image: "19.09.2026.jpg", text: "Осень началась красиво, потому что ты была рядом 🍂❤️" },
        { date: "30.09.2026", image: "30.09.2026.jpg", text: "Ещё одно воспоминание в нашу копилку счастливых дней ✨" },
        { date: "24.10.2026", image: "24.10.2026.jpg", text: "Даже в прохладные дни рядом с тобой всегда уютно и светло 🕯️" },
        { date: "19.11.2026", image: "19.11.2026.jpg", text: "Каждый такой кадр напоминает, сколько всего прекрасного мы уже прошли 💫" },
        { date: "20.11.2026", image: "20.11.2026.jpg", text: "И пусть в новом году таких счастливых фотографий станет в сто раз больше! 🥂❤️" }
    ];

    // Строим карточки на прищепках
    const itemsContainer = document.getElementById('timelineItems');
    if (itemsContainer) {
        timelineData.forEach((item, idx) => {
            const row = document.createElement('div');
            row.className = 'timeline-row';

            const tilt = (idx % 2 === 0 ? -2.2 : 2.2) + 'deg';
            const mediaHtml = item.image
                ? `<img src="${item.image}" alt="${item.date}" loading="lazy">`
                : `<div class="pinned-quote-only">«${item.text}»</div>`;

            row.innerHTML = `
                <div class="pinned-photo-card" style="--card-tilt: ${tilt}">
                    <div class="clothespin"></div>
                    ${mediaHtml}
                </div>
                <div class="timeline-text-box">
                    <div class="timeline-date-badge">${item.date}</div>
                    <div class="timeline-story">${item.text}</div>
                </div>
            `;
            itemsContainer.appendChild(row);
        });
    }

    // Функция отрисовки красивой объёмной волнистой гирлянды с лампочками и ореолами
    function drawWaveGarland() {
        const wrapper = document.getElementById('garlandTimeline');
        const svg = document.getElementById('waveGarlandSvg');
        if (!wrapper || !svg) return;

        const W = wrapper.offsetWidth;
        const H = wrapper.offsetHeight;
        if (W === 0 || H === 0) return;

        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        svg.innerHTML = '';
        const svgNS = "http://www." + "w3.org/2000/svg";

        const palette = [
            { id: "w-gold", core: "#fffde7", body: "#ffd54f", glow: "#ff8f00" },
            { id: "w-ruby", core: "#ffebee", body: "#ff5252", glow: "#c62828" },
            { id: "w-ice",  core: "#e0f7fa", body: "#40c4ff", glow: "#0277bd" },
            { id: "w-mint", core: "#e8f5e9", body: "#69f0ae", glow: "#2e7d32" },
            { id: "w-rose", core: "#fce4ec", body: "#ff6090", glow: "#ad1457" }
        ];

        // Радиальные градиенты для мягкого светового ореола
        const defs = document.createElementNS(svgNS, 'defs');
        palette.forEach(c => {
            const grad = document.createElementNS(svgNS, 'radialGradient');
            grad.setAttribute('id', c.id);

            const s1 = document.createElementNS(svgNS, 'stop');
            s1.setAttribute('offset', '0%');
            s1.setAttribute('stop-color', c.body);
            s1.setAttribute('stop-opacity', '0.8');

            const s2 = document.createElementNS(svgNS, 'stop');
            s2.setAttribute('offset', '50%');
            s2.setAttribute('stop-color', c.glow);
            s2.setAttribute('stop-opacity', '0.3');

            const s3 = document.createElementNS(svgNS, 'stop');
            s3.setAttribute('offset', '100%');
            s3.setAttribute('stop-color', c.glow);
            s3.setAttribute('stop-opacity', '0');

            grad.appendChild(s1);
            grad.appendChild(s2);
            grad.appendChild(s3);
            defs.appendChild(grad);
        });
        svg.appendChild(defs);

        const amplitude = W <= 768 ? W * 0.36 : W * 0.28;
        const centerX = W / 2;
        const stepY = 16;
        const waveLength = 340;

        let pathMain = '';
        let pathTwin = '';
        const points = [];

        for (let y = 0; y <= H; y += stepY) {
            const angle = (y / waveLength) * Math.PI * 2;
            const x = centerX + Math.sin(angle) * amplitude;
            const xTwin = centerX + Math.sin(angle + 0.14) * (amplitude * 0.98);

            pathMain += (y === 0 ? `M ${x.toFixed(1)} ${y}` : ` L ${x.toFixed(1)} ${y}`);
            pathTwin += (y === 0 ? `M ${xTwin.toFixed(1)} ${y}` : ` L ${xTwin.toFixed(1)} ${y}`);
            points.push({ x, y, slope: Math.cos(angle) });
        }

        // Тень от провода
        const wireShadow = document.createElementNS(svgNS, 'path');
        wireShadow.setAttribute('d', pathMain);
        wireShadow.setAttribute('stroke', 'rgba(0, 0, 0, 0.55)');
        wireShadow.setAttribute('stroke-width', '5');
        wireShadow.setAttribute('fill', 'none');
        wireShadow.setAttribute('transform', 'translate(2, 4)');
        svg.appendChild(wireShadow);

        // Основной тёмно-изумрудный кабель + переплёт
        const wire1 = document.createElementNS(svgNS, 'path');
        wire1.setAttribute('d', pathMain);
        wire1.setAttribute('stroke', '#14361d');
        wire1.setAttribute('stroke-width', '3.2');
        wire1.setAttribute('fill', 'none');
        svg.appendChild(wire1);

        const wire2 = document.createElementNS(svgNS, 'path');
        wire2.setAttribute('d', pathTwin);
        wire2.setAttribute('stroke', '#225430');
        wire2.setAttribute('stroke-width', '1.8');
        wire2.setAttribute('stroke-dasharray', '6 5');
        wire2.setAttribute('fill', 'none');
        svg.appendChild(wire2);

        // Объёмные лампочки на цоколях вдоль волны
        const isMobile = W <= 768;
        const stepIndex = isMobile ? 3 : 2;

        points.forEach((pt, idx) => {
            if (idx === 0 || idx % stepIndex !== 0) return;

            const color = palette[(idx / stepIndex) % palette.length];
            const side = idx % (stepIndex * 2) === 0 ? 1 : -1;
            const tilt = side * 32 - pt.slope * 18;
            const delay = ((idx * 0.19) % 2.2).toFixed(2) + 's';

            // 1. Мягкий ореол свечения
            const halo = document.createElementNS(svgNS, 'circle');
            halo.setAttribute('cx', pt.x.toFixed(1));
            halo.setAttribute('cy', (pt.y + 8).toFixed(1));
            halo.setAttribute('r', isMobile ? '22' : '28');
            halo.setAttribute('fill', `url(#${color.id})`);
            halo.setAttribute('class', 'wave-halo');
            halo.style.animationDelay = delay;
            svg.appendChild(halo);

            // 2. Группа лампочки (цоколь + колба + светящаяся нить)
            const g = document.createElementNS(svgNS, 'g');
            g.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${tilt.toFixed(1)})`);
            g.setAttribute('class', 'wave-bulb-group');
            g.style.animationDelay = delay;

            const socket = document.createElementNS(svgNS, 'rect');
            socket.setAttribute('x', '-2.6');
            socket.setAttribute('y', '-1');
            socket.setAttribute('width', '5.2');
            socket.setAttribute('height', '5');
            socket.setAttribute('rx', '1.2');
            socket.setAttribute('fill', '#1d3b25');
            socket.setAttribute('stroke', '#386641');
            socket.setAttribute('stroke-width', '0.6');
            g.appendChild(socket);

            const glass = document.createElementNS(svgNS, 'ellipse');
            glass.setAttribute('cx', '0');
            glass.setAttribute('cy', '9.5');
            glass.setAttribute('rx', '5.2');
            glass.setAttribute('ry', '7.8');
            glass.setAttribute('fill', color.body);
            g.appendChild(glass);

            const core = document.createElementNS(svgNS, 'ellipse');
            core.setAttribute('cx', '-0.8');
            core.setAttribute('cy', '8.5');
            core.setAttribute('rx', '2.1');
            core.setAttribute('ry', '4.2');
            core.setAttribute('fill', color.core);
            g.appendChild(core);

            svg.appendChild(g);
        });
    }
    window.addEventListener('resize', drawWaveGarland);

    // В) Отслеживаем открытие всех 13 игрушек и 3 подарков
    const openedOrnaments = new Set();
    const openedGifts = new Set();
    let unlocked = false;

    function checkAllOpened() {
        if (unlocked) return;
        if (openedOrnaments.size >= 13 && openedGifts.size >= 3) {
            unlocked = true;
            document.body.classList.add('unlocked-scroll');
            setTimeout(drawWaveGarland, 100);
        }
    }

    document.querySelectorAll('.ornament').forEach((el, idx) => {
        el.addEventListener('click', () => {
            openedOrnaments.add(idx);
            checkAllOpened();
        });
    });

    document.querySelectorAll('.gift').forEach(gift => {
        gift.addEventListener('click', () => {
            openedGifts.add(gift.dataset.gift);
            checkAllOpened();
        });
    });

    const banner = document.getElementById('scrollBanner');
    if (banner) {
        banner.addEventListener('click', () => {
            document.getElementById('timelineSection').scrollIntoView({ behavior: 'smooth' });
        });
    }
})();



// 11. КРАСИВОЕ ОБЪЁМНОЕ 3D-СЕРДЦЕ ИЗ «Я ТЕБЯ ЛЮБЛЮ» НА РАЗНЫХ ЯЗЫКАХ
(function initBeautifulLoveHeart() {
    const canvas = document.getElementById('loveHeartCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const phrases = [
        "Я тебя люблю", "I love you", "Je t'aime", "Te amo", "Ti amo",
        "Ich liebe dich", "사랑해", "愛してる", "我爱你", "Σ'αγαπώ",
        "Eu te amo", "Seni seviyorum", "Ik hou van jou", "Jag älskar dig",
        "Kocham Cię", "Miluji tě", "Te iubesc", "Szeretlek", "Jeg elsker dig",
        "Minä rakastan sinua", "Volim te", "Mahal kita", "Aku cinta kamu",
        "Anh yêu em", "ฉันรักคุณ", "أحبك", "אני אוהב אותך",
        "Мен сени сүйөм", "Я кохаю тебе", "Ես քեզ սիրում եմ"
    ];

    const isMobile = window.innerWidth <= 768;
    const items = [];

    // 1. Внешний чёткий контур сердца (2 кольца, чтобы форма была идеальной)
    const contourCount = isMobile ? 38 : 54;
    for (let i = 0; i < contourCount; i++) {
        const t = (Math.PI * 2 * i) / contourCount;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const hz = Math.sin(t * 3) * 3.5;

        items.push({
            x: hx,
            y: hy,
            z: hz,
            text: phrases[i % phrases.length],
            isContour: true,
            baseSize: isMobile ? 12.5 : 14.5
        });
    }

    // 2. Внутренний объёмный слой (равномерная спираль Фибоначчи внутри сердца)
    const innerCount = isMobile ? 34 : 52;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let j = 0; j < innerCount; j++) {
        const frac = (j + 0.5) / innerCount;
        const shell = 0.25 + Math.sqrt(frac) * 0.65;
        const t = j * goldenAngle;

        const hx = 16 * Math.pow(Math.sin(t), 3) * shell;
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * shell;
        // Выпуклый объём в центре (как подушечка сердца)
        const dome = Math.sqrt(Math.max(0, 1 - shell * shell)) * 7.5;
        const hz = (j % 2 === 0 ? 1 : -1) * dome;

        items.push({
            x: hx,
            y: hy,
            z: hz,
            text: phrases[(j + 7) % phrases.length],
            isContour: false,
            baseSize: isMobile ? 11 : 13
        });
    }

    // 3. Мерцающие золотые и розовые искорки вокруг сердца
    const sparkles = Array.from({ length: isMobile ? 24 : 40 }, (_, k) => {
        const t = (Math.PI * 2 * k) / (isMobile ? 24 : 40);
        const dist = 1.06 + Math.random() * 0.16;
        return {
            x: 16 * Math.pow(Math.sin(t), 3) * dist,
            y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * dist,
            z: (Math.random() - 0.5) * 10,
            phase: Math.random() * Math.PI * 2,
            size: 1.5 + Math.random() * 2.2,
            gold: k % 3 === 0
        };
    });

    let angleY = 0;
    let time = 0;
    let isVisible = false;

    const observer = new IntersectionObserver((entries) => {
        isVisible = entries[0].isIntersecting;
    }, { threshold: 0.05 });
    observer.observe(canvas);

    function renderHeart() {
        requestAnimationFrame(renderHeart);
        if (!isVisible || !document.body.classList.contains('unlocked-scroll')) return;

        const W = canvas.width;
        const H = canvas.height;
        const cx = W / 2;
        const cy = H / 2 - 14;

        ctx.clearRect(0, 0, W, H);

        time += 0.048;
        // Мягкое покачивание влево-вправо (от -28° до +28°), чтобы контур сердца всегда оставался узнаваемым
        angleY = Math.sin(time * 0.35) * 0.48;

        // Двойное ритмичное сердцебиение (тук-тук)
        const beat = 1 + 0.06 * Math.pow(Math.sin(time), 4) + 0.03 * Math.pow(Math.sin(time + 0.45), 6);
        const scaleBase = (W / 38.5) * beat;

        // Мягкое внутреннее свечение сердца
        const radialGlow = ctx.createRadialGradient(cx, cy + 10, 15, cx, cy + 10, W * 0.38 * beat);
        radialGlow.addColorStop(0, "rgba(255, 30, 86, 0.32)");
        radialGlow.addColorStop(0.55, "rgba(255, 77, 109, 0.12)");
        radialGlow.addColorStop(1, "rgba(255, 77, 109, 0)");
        ctx.fillStyle = radialGlow;
        ctx.beginPath();
        ctx.arc(cx, cy + 10, W * 0.38 * beat, 0, Math.PI * 2);
        ctx.fill();

        const cosA = Math.cos(angleY);
        const sinA = Math.sin(angleY);
        const fov = 46;

        // Рисуем искорки вокруг контура
        sparkles.forEach(s => {
            const rx = s.x * cosA - s.z * sinA;
            const rz = s.x * sinA + s.z * cosA;
            const p = fov / (fov + rz);
            const sx = cx + rx * scaleBase * p;
            const sy = cy + s.y * scaleBase * p;
            const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.4 + s.phase));

            ctx.globalAlpha = twinkle;
            ctx.fillStyle = s.gold ? "#ffd700" : "#ff8fa3";
            ctx.beginPath();
            ctx.arc(sx, sy, s.size * p, 0, Math.PI * 2);
            ctx.fill();
        });

        // Проецируем и сортируем все фразы по глубине
        const projected = items.map(p => {
            const rx = p.x * cosA - p.z * sinA;
            const rz = p.x * sinA + p.z * cosA;
            const perspective = fov / (fov + rz);

            return {
                screenX: cx + rx * scaleBase * perspective,
                screenY: cy + p.y * scaleBase * perspective,
                z: rz,
                scale: perspective,
                text: p.text,
                isContour: p.isContour,
                fontSize: p.baseSize * perspective * (beat * 0.96)
            };
        });

        projected.sort((a, b) => b.z - a.z);

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        for (let i = 0; i < projected.length; i++) {
            const w = projected[i];
            // Передний план — яркий кремово-золотой и алый, задний — приглушённый бордовый
            const depthNorm = Math.max(0, Math.min(1, (1.18 - w.scale) / 0.36));
            const alpha = Math.max(0.28, 1 - depthNorm * 0.68);
            ctx.globalAlpha = alpha;

            if (w.isContour && w.z < 1) {
                ctx.fillStyle = w.z < -2 ? "#fff0f3" : "#ff758f";
            } else if (w.z < -2.5) {
                ctx.fillStyle = "#ffd166";
            } else {
                ctx.fillStyle = "#ff4d6d";
            }

            ctx.font = `bold ${w.fontSize.toFixed(1)}px Georgia, serif`;
            ctx.fillText(w.text, w.screenX, w.screenY);
        }

        // Центральное сияющее признание в самом сердце
        ctx.globalAlpha = 0.96;
        ctx.fillStyle = "#ffffff";
        const centerFont = (isMobile ? 22 : 27) * beat;
        ctx.font = `bold ${centerFont.toFixed(1)}px Georgia, serif`;
        ctx.fillText("Я тебя люблю ❤️", cx, cy - 4);

        ctx.globalAlpha = 1;
    }

    requestAnimationFrame(renderHeart);
})();

// 12. УПРАВЛЕНИЕ ФОНОВОЙ МУЗЫКОЙ (ФАЙЛ music.mp3 В ПАПКЕ ПРОЕКТА)
(function initBackgroundMusic() {
    const music = document.getElementById('bgMusic');
    const toggleBtn = document.getElementById('musicToggleBtn');
    const startBtn = document.getElementById('startBtn');
    if (!music || !toggleBtn) return;

    music.volume = 0.35; // Комфортная громкость (35%), чтобы не заглушать салют

    function playMusic() {
        music.play().then(() => {
            toggleBtn.textContent = '🔊';
            toggleBtn.classList.add('playing');
        }).catch(() => {});
    }

    function pauseMusic() {
        music.pause();
        toggleBtn.textContent = '🔇';
        toggleBtn.classList.remove('playing');
    }

    // Автозапуск при нажатии на стартовую кнопку «С Новым Годом!»
    if (startBtn) {
        startBtn.addEventListener('click', playMusic);
    }

    // Ручное переключение кнопкой в углу
    toggleBtn.addEventListener('click', () => {
        if (music.paused) {
            playMusic();
        } else {
            pauseMusic();
        }
    });
})();
