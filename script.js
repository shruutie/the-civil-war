
const characters = [
    "Iron Man",
    "Captain America",
    "Thor",
    "Hulk",
    "Black Widow",
    "Hawkeye",
    "Spider-Man",
    "Doctor Strange",
    "Scarlet Witch",
    "Vision",
    "Falcon",
    "Winter Soldier",
    "War Machine",
    "Black Panther",
    "Captain Marvel",
    "Ant-Man",
    "Quicksilver",
    "Wong",
    "Shang-Chi",
    "Star-Lord",
    "Gamora",
    "Drax",
    "Loki",
    "Odin",
    "The Thing",
    "Silver Surfer",
    "Wolverine",
    "Deadpool",
    "Professor X",
    "Black Bolt",
    "Mister Fantastic",
    "Human Torch",
    "Venom",
    "Daredevil",
    "The Ancient One"
].map(name => ({
    name,
    image: `images/${name.toLowerCase().replace(/\s+/g, "-")}.jpg`
}));

const homeScreen = document.getElementById("home-screen");
const gameScreen = document.getElementById("game-screen");
const playBtn = document.getElementById("play-btn");
const restartBtn = document.getElementById("restart-btn");
const downloadBtn = document.getElementById("download-btn");
const opponents = document.getElementById("opponents");
const saviours = document.getElementById("saviours");
const progress = document.getElementById("progress");
const progressFill = document.getElementById("progress-fill");
const resultButtons = document.getElementById("result-buttons");

let revealedCount = 0;
let selectedCharacters = [];
let gameId = 0;
let finishTimer = null;
let isDownloading = false;

function shuffle(array) {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

function startGame() {
    if (isDownloading) return;

    gameId++;
    clearTimeout(finishTimer);

    revealedCount = 0;
    homeScreen.hidden = true;
    gameScreen.hidden = false;
    resultButtons.hidden = true;

    opponents.innerHTML = "";
    saviours.innerHTML = "";
    downloadBtn.disabled = false;

    updateProgress();

    selectedCharacters = shuffle(characters).slice(0, 10);

    selectedCharacters.slice(0, 5).forEach((character, index) => {
        opponents.appendChild(createCard(character, index, "opponent"));
    });

    selectedCharacters.slice(5, 10).forEach((character, index) => {
        saviours.appendChild(createCard(character, index, "saviour"));
    });

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });
}

function createCard(character, index, type) {
    const card = document.createElement("button");

    card.type = "button";
    card.className = `card ${type}`;

    const delay = type === "opponent"
        ? index * 0.09
        : (index + 5) * 0.09;

    card.style.animationDelay = `${delay}s`;

    card.setAttribute(
        "aria-label",
        `Reveal your ${type} Avenger number ${index + 1}`
    );

    card.setAttribute("aria-pressed", "false");

    card.innerHTML = `
        <div class="card-inner">
            <div class="card-front">
                <span class="question-mark">?</span>
                <span class="card-label">
                    Reveal your ${type}<br>
                    Avenger No. ${index + 1}
                </span>
            </div>

            <div class="card-back" aria-hidden="true">
                <img src="${character.image}" alt="${character.name}" draggable="false">
                <span class="character-name">${character.name}</span>
            </div>
        </div>
    `;

    const image = card.querySelector("img");

    image.addEventListener("error", () => {
        console.warn(`Image not found: ${character.image}`);
        image.alt = `${character.name} - Image unavailable`;
    });

    card.addEventListener("click", () => {
        revealCard(card, character, type);
    });

    return card;
}

function revealCard(card, character, type) {
    if (card.classList.contains("revealed")) return;

    card.classList.add("revealed");
    card.setAttribute("aria-pressed", "true");
    card.setAttribute("aria-label", `${type}: ${character.name}`);

    card.querySelector(".card-front").setAttribute("aria-hidden", "true");
    card.querySelector(".card-back").setAttribute("aria-hidden", "false");

    revealedCount++;
    updateProgress();

    if (revealedCount === 10) {
        const currentGame = gameId;

        finishTimer = setTimeout(() => {
            if (currentGame === gameId) {
                finishGame();
            }
        }, 800);
    }
}

function updateProgress() {
    progress.textContent = `${revealedCount} / 10 characters revealed`;
    progressFill.style.width = `${revealedCount * 10}%`;
}

function finishGame() {
    progress.textContent = "All 10 Avengers revealed!";
    progressFill.style.width = "100%";
    resultButtons.hidden = false;
}

function roundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);

    ctx.beginPath();
    ctx.moveTo(x + r, y);

    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);

    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);

    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);

    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);

    ctx.closePath();
}

function drawImageContain(ctx, img, x, y, width, height) {
    ctx.fillStyle = "#f4f4f4";
    ctx.fillRect(x, y, width, height);

    const padding = 4;
    const availableWidth = width - padding * 2;
    const availableHeight = height - padding * 2;

    const scale = Math.min(
        availableWidth / img.naturalWidth,
        availableHeight / img.naturalHeight
    );

    const newWidth = img.naturalWidth * scale;
    const newHeight = img.naturalHeight * scale;
    const dx = x + (width - newWidth) / 2;
    const dy = y + padding;

    ctx.drawImage(img, dx, dy, newWidth, newHeight);
}

function drawSpiderWeb(ctx, x, y, width, height) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width / 1200, height / 80);

    ctx.strokeStyle = "#829583";
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.85;

    const webPaths = [
        "M0 40 L1200 40",
        "M0 0 Q600 70 1200 0",
        "M0 80 Q600 10 1200 80",
        "M0 20 Q600 55 1200 20",
        "M0 60 Q600 25 1200 60",
        "M100 10 Q80 40 100 70",
        "M200 18 Q180 40 200 62",
        "M300 26 Q280 40 300 54",
        "M400 32 Q380 40 400 48",
        "M500 37 L500 43",
        "M600 35 L600 45",
        "M700 37 L700 43",
        "M800 32 Q820 40 800 48",
        "M900 26 Q920 40 900 54",
        "M1000 18 Q1020 40 1000 62",
        "M1100 10 Q1120 40 1100 70"
    ];

    webPaths.forEach(path => {
        ctx.stroke(new Path2D(path));
    });

    ctx.restore();
}

function drawTeamHeading(ctx, text, y, color, canvasWidth) {
    ctx.save();

    ctx.font = "700 36px Oswald, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;

    ctx.fillText(text, canvasWidth / 2, y);

    const textWidth = ctx.measureText(text).width;
    const leftEnd = canvasWidth / 2 - textWidth / 2 - 30;
    const rightStart = canvasWidth / 2 + textWidth / 2 + 30;

    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(60, y);
    ctx.lineTo(leftEnd, y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rightStart, y);
    ctx.lineTo(canvasWidth - 60, y);
    ctx.stroke();

    ctx.restore();
}

function drawResultCard(ctx, character, image, x, y, width, height, type) {
    const nameHeight = 46;
    const imageHeight = height - nameHeight;

    const borderColor = type === "opponent"
        ? "#8c4444"
        : "#71975b";

    ctx.save();

    roundedRect(ctx, x, y, width, height, 9);
    ctx.clip();

    if (image && image.complete && image.naturalWidth > 0) {
        drawImageContain(ctx, image, x, y, width, imageHeight);
    } else {
        ctx.fillStyle = "#202820";
        ctx.fillRect(x, y, width, imageHeight);

        ctx.fillStyle = "#a1b69a";
        ctx.font = "70px Anton, Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText("?", x + width / 2, y + imageHeight / 2);
    }

    const nameGradient = ctx.createLinearGradient(
        x, y + imageHeight,
        x + width, y + height
    );

    if (type === "opponent") {
        nameGradient.addColorStop(0, "#421919");
        nameGradient.addColorStop(1, "#1c0d0d");
    } else {
        nameGradient.addColorStop(0, "#284d28");
        nameGradient.addColorStop(1, "#102315");
    }

    ctx.fillStyle = nameGradient;
    ctx.fillRect(x, y + imageHeight, width, nameHeight);

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    let fontSize = 23;
    const characterName = character.name.toUpperCase();

    ctx.font = `600 ${fontSize}px Oswald, Arial`;

    while (ctx.measureText(characterName).width > width - 14 && fontSize > 12) {
        fontSize--;
        ctx.font = `600 ${fontSize}px Oswald, Arial`;
    }

    ctx.fillText(
        characterName,
        x + width / 2,
        y + imageHeight + nameHeight / 2,
        width - 14
    );

    ctx.restore();

    roundedRect(ctx, x, y, width, height, 9);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    ctx.stroke();
}

async function downloadResult() {
    if (revealedCount !== 10 || isDownloading) return;

    isDownloading = true;
    downloadBtn.disabled = true;
    restartBtn.disabled = true;

    const originalButton = downloadBtn.innerHTML;
    downloadBtn.textContent = "GENERATING IMAGE...";

    try {
        if (document.fonts) {
            await Promise.allSettled([
                document.fonts.load("64px Anton"),
                document.fonts.load("700 36px Oswald"),
                document.fonts.load("600 23px Oswald")
            ]);
        }

        const cardImages = [
            ...document.querySelectorAll(".card-back img")
        ];

        await Promise.allSettled(cardImages.map(image => image.decode()));

        const canvas = document.createElement("canvas");
        canvas.width = 1600;
        canvas.height = 1200;

        const ctx = canvas.getContext("2d");
        const W = canvas.width;
        const H = canvas.height;

        const background = ctx.createLinearGradient(0, 0, W, H);

        background.addColorStop(0, "#101a13");
        background.addColorStop(0.5, "#080d0a");
        background.addColorStop(1, "#050907");

        ctx.fillStyle = background;
        ctx.fillRect(0, 0, W, H);

        const glow = ctx.createRadialGradient(
            W / 2, 0, 0,
            W / 2, 0, 850
        );

        glow.addColorStop(0, "rgba(80, 125, 60, 0.35)");
        glow.addColorStop(1, "rgba(80, 125, 60, 0)");

        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);

        roundedRect(ctx, 15, 15, W - 30, H - 30, 15);

        ctx.strokeStyle = "#40523e";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillStyle = "#8aae69";
        ctx.font = "500 23px Oswald, Arial";
        ctx.fillText("THE DOOMSDAY EVENT", W / 2, 50);

        const titleGradient = ctx.createLinearGradient(0, 75, 0, 155);

        titleGradient.addColorStop(0, "#ffffff");
        titleGradient.addColorStop(0.45, "#b8c8b8");
        titleGradient.addColorStop(0.70, "#758774");
        titleGradient.addColorStop(1, "#e0e7dc");

        ctx.fillStyle = titleGradient;
        ctx.font = "84px Anton, Impact, sans-serif";
        ctx.fillText("THE CIVIL WAR", W / 2, 117);

        ctx.fillStyle = "#8aae69";
        ctx.font = "500 23px Oswald, Arial";
        ctx.fillText("DOOMSDAY IS COMING", W / 2, 180);

        drawTeamHeading(ctx, "FIGHTING ME", 240, "#d34b4b", W);
        drawTeamHeading(ctx, "PROTECTING ME", 720, "#8bcf69", W);

        const cardWidth = 280;
        const cardHeight = 350;
        const cardGap = 20;

        const totalWidth = cardWidth * 5 + cardGap * 4;
        const startX = (W - totalWidth) / 2;

        const opponentY = 275;
        const saviourY = 755;

        for (let i = 0; i < 10; i++) {
            const character = selectedCharacters[i];
            const image = cardImages[i];
            const column = i % 5;

            const x = startX + column * (cardWidth + cardGap);
            const y = i < 5 ? opponentY : saviourY;
            const type = i < 5 ? "opponent" : "saviour";

            drawResultCard(
                ctx, character, image,
                x, y, cardWidth, cardHeight, type
            );
        }

        drawSpiderWeb(ctx, 60, 645, W - 120, 48);

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "500 21px Oswald, Arial";
        ctx.fillStyle = "#8aae69";

        ctx.fillText("WILL YOU SURVIVE?", W / 2, 1150);

        const blob = await new Promise((resolve, reject) => {
            canvas.toBlob(result => {
                if (result) {
                    resolve(result);
                } else {
                    reject(new Error("Could not generate PNG"));
                }
            }, "image/png");
        });

        const imageURL = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.download = "the-civil-war-doomsday.png";
        link.href = imageURL;

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(imageURL);
        }, 30000);

    } catch (error) {
        console.error("Download error:", error);
        alert("Unable to download the result. Please try again using Live Server.");
    } finally {
        isDownloading = false;
        downloadBtn.disabled = false;
        restartBtn.disabled = false;
        downloadBtn.innerHTML = originalButton;
    }
}

playBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);
downloadBtn.addEventListener("click", downloadResult);
