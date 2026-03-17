class NICEExperience {
  constructor() {
    this.frameCount = 242;
    this.images = [];
    this.currentFrame = 0;

    this.canvas = document.getElementById("main-canvas");
    this.ctx = this.canvas.getContext("2d");

    this.bgCanvas = document.getElementById("ambient-canvas");
    this.bgCtx = this.bgCanvas.getContext("2d");

    this.init();
  }

  preloadImages() {
    for (let i = 1; i <= this.frameCount; i++) {
      const img = new Image();
      img.src = `frames/ezgif-frame-${String(i).padStart(3, '0')}.jpg`;
      this.images.push(img);
    }
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;

    this.bgCanvas.width = window.innerWidth;
    this.bgCanvas.height = window.innerHeight;
  }

  drawFrame(index) {
    const img = this.images[index];
    if (!img) return;

    // FOREGROUND
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.drawImage(img, 0, 0, this.canvas.width, this.canvas.height);

    // BACKGROUND
    this.bgCtx.clearRect(0, 0, this.bgCanvas.width, this.bgCanvas.height);
    this.bgCtx.drawImage(img, -50, -50, this.bgCanvas.width + 100, this.bgCanvas.height + 100);
  }

  setupScroll() {
  gsap.registerPlugin(ScrollTrigger);

  // FRAME ANIMATION
  gsap.to(this, {
    currentFrame: this.frameCount - 1,
    ease: "none",
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: "bottom top",
      scrub: true
    },
    onUpdate: () => {
      this.drawFrame(Math.floor(this.currentFrame));
    }
  });

  // 🔥 TEXT ANIMATION (LIKE REEL)
  gsap.to(".hero-text h1", {
    opacity: 1,
    scale: 1,
    scrollTrigger: {
      trigger: ".hero",
      start: "top 80%",
      end: "top 30%",
      scrub: true
    }
  });

  gsap.to(".hero-text h1", {
    opacity: 0,
    scale: 1.1,
    scrollTrigger: {
      trigger: ".hero",
      start: "center center",
      end: "bottom top",
      scrub: true
    }
  });
}

  initSmoothScroll() {
    const lenis = new Lenis();

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);
  }

  init() {
    this.preloadImages();
    this.resizeCanvas();
    this.setupScroll();
    this.initSmoothScroll();

    window.addEventListener("resize", () => this.resizeCanvas());
  }
}

new NICEExperience();
function goToCategory(category) {
  window.location.href = `menu.html?category=${category}`;
}

// ================= CHATBOT =================

// ⚠️ TEMP ONLY (replace with new key, use backend later)
const API_KEY = "YOUR_NEW_API_KEY";

// Toggle chatbot
const chatbotBtn = document.getElementById("chatbot-button");
const chatbot = document.getElementById("chatbot-container");

chatbotBtn.onclick = () => {
  chatbot.classList.toggle("hidden");
};

// Add message to UI
function addMessage(text, sender) {
  const msgDiv = document.createElement("div");
  msgDiv.classList.add("message", sender);
  msgDiv.innerText = text;

  const chatBox = document.getElementById("chat-messages");
  chatBox.appendChild(msgDiv);

  chatBox.scrollTop = chatBox.scrollHeight;
}

// Send message to Gemini
async function sendMessage() {
  const input = document.getElementById("user-input");
  const userText = input.value.trim();

  if (!userText) return;

  addMessage(userText, "user");
  input.value = "";

  // Typing indicator
  addMessage("Typing...", "bot");

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are a helpful assistant for a cooking website. Keep answers short and helpful.\nUser: ${userText}`
                }
              ]
            }
          ]
        }),
      }
    );

    const data = await response.json();

    const botReply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I couldn't understand.";

    // Remove "Typing..."
    const messages = document.getElementById("chat-messages");
    messages.removeChild(messages.lastChild);

    addMessage(botReply, "bot");

  } catch (error) {
    addMessage("Error connecting to AI", "bot");
  }
}

// Enter key support
document.getElementById("user-input").addEventListener("keypress", function(e) {
  if (e.key === "Enter") {
    sendMessage();
  }
});