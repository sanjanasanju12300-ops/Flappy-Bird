const RAD = Math.PI / 180;
const scrn = document.getElementById("canvas");
const sctx = scrn.getContext("2d");
scrn.tabIndex = 1;
scrn.addEventListener("click", () => {
  switch (state.curr) {
    case state.getReady:
      state.curr = state.Play;
      SFX.start.play();
      break;
    case state.Play:
      bird.flap();
      break;
    case state.gameOver:
      state.curr = state.getReady;
      bird.speed = 0;
      bird.y = 100;
      pipe.pipes = [];
      UI.score.curr = 0;
      SFX.played = false;
      break;
  }
});

scrn.onkeydown = function keyDown(e) {
  if (e.keyCode == 32 || e.keyCode == 87 || e.keyCode == 38) {
    // Space Key or W key or arrow up
    switch (state.curr) {
      case state.getReady:
        state.curr = state.Play;
        SFX.start.play();
        break;
      case state.Play:
        bird.flap();
        break;
      case state.gameOver:
        state.curr = state.getReady;
        bird.speed = 0;
        bird.y = 100;
        pipe.pipes = [];
        UI.score.curr = 0;
        SFX.played = false;
        break;
    }
  }
};

let frames = 0;
let dx = 2;
const state = {
  curr: 0,
  getReady: 0,
  Play: 1,
  gameOver: 2,
};
const SFX = {
  start: new Audio(),
  flap: new Audio(),
  score: new Audio(),
  hit: new Audio(),
  die: new Audio(),
  played: false,
};

// Generate new sound effects using Web Audio API
function generateSounds() {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  
  // Start sound - ascending tone
  function createStartSound() {
    const duration = 0.3;
    const buffer = audioContext.createBuffer(1, duration * audioContext.sampleRate, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < data.length; i++) {
      const t = i / audioContext.sampleRate;
      data[i] = Math.sin(2 * Math.PI * (200 + t * 400) * t) * Math.exp(-t * 3) * 0.3;
    }
    
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    return source;
  }
  
  // Flap sound - quick whoosh
  function createFlapSound() {
    const duration = 0.1;
    const buffer = audioContext.createBuffer(1, duration * audioContext.sampleRate, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < data.length; i++) {
      const t = i / audioContext.sampleRate;
      data[i] = (Math.random() - 0.5) * Math.exp(-t * 20) * 0.2;
    }
    
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    return source;
  }
  
  // Score sound - pleasant chime
  function createScoreSound() {
    const duration = 0.2;
    const buffer = audioContext.createBuffer(1, duration * audioContext.sampleRate, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < data.length; i++) {
      const t = i / audioContext.sampleRate;
      data[i] = (Math.sin(2 * Math.PI * 800 * t) + Math.sin(2 * Math.PI * 1200 * t) * 0.5) * Math.exp(-t * 5) * 0.2;
    }
    
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    return source;
  }
  
  // Hit sound - impact
  function createHitSound() {
    const duration = 0.15;
    const buffer = audioContext.createBuffer(1, duration * audioContext.sampleRate, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < data.length; i++) {
      const t = i / audioContext.sampleRate;
      data[i] = (Math.random() - 0.5) * Math.exp(-t * 15) * 0.4;
    }
    
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    return source;
  }
  
  // Die sound - descending tone
  function createDieSound() {
    const duration = 0.5;
    const buffer = audioContext.createBuffer(1, duration * audioContext.sampleRate, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < data.length; i++) {
      const t = i / audioContext.sampleRate;
      data[i] = Math.sin(2 * Math.PI * (400 - t * 300) * t) * Math.exp(-t * 2) * 0.3;
    }
    
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    return source;
  }
  
  // Replace the play methods
  SFX.start.play = function() {
    createStartSound().start();
  };
  
  SFX.flap.play = function() {
    createFlapSound().start();
  };
  
  SFX.score.play = function() {
    createScoreSound().start();
  };
  
  SFX.hit.play = function() {
    createHitSound().start();
  };
  
  SFX.die.play = function() {
    createDieSound().start();
  };
}

// Fire particle system
const fireParticles = {
  particles: [],
  maxParticles: 15,
  
  createParticle: function(x, y) {
    return {
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 2,
      vy: Math.random() * -2 - 1,
      life: 1.0,
      maxLife: 1.0,
      size: Math.random() * 3 + 2
    };
  },
  
  update: function() {
    // Add new particles near the bird
    if (state.curr === state.Play && frames % 2 === 0) {
      for (let i = 0; i < 2; i++) {
        if (this.particles.length < this.maxParticles) {
          this.particles.push(
            this.createParticle(
              bird.x - 10 + Math.random() * 5,
              bird.y + Math.random() * 10 - 5
            )
          );
        }
      }
    }
    
    // Update existing particles
    this.particles = this.particles.filter(particle => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.1; // gravity
      particle.life -= 0.05;
      
      return particle.life > 0;
    });
  },
  
  draw: function() {
    this.particles.forEach(particle => {
      const alpha = particle.life / particle.maxLife;
      const hue = 10 + (1 - alpha) * 50; // Red to yellow
      
      sctx.save();
      sctx.globalAlpha = alpha;
      sctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
      sctx.shadowBlur = 10;
      sctx.shadowColor = `hsl(${hue}, 100%, 50%)`;
      
      sctx.beginPath();
      sctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      sctx.fill();
      
      sctx.restore();
    });
  }
};

// Blast particle system for game over
const blastParticles = {
  particles: [],
  blasting: false,
  
  createBlastParticle: function(x, y) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 8 + 2;
    return {
      x: x,
      y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1.0,
      maxLife: 1.0,
      size: Math.random() * 6 + 2,
      color: Math.random() > 0.5 ? 'fire' : 'explosion'
    };
  },
  
  triggerBlast: function(x, y) {
    this.blasting = true;
    this.particles = [];
    
    // Create explosion particles
    for (let i = 0; i < 30; i++) {
      this.particles.push(this.createBlastParticle(x, y));
    }
  },
  
  update: function() {
    if (!this.blasting) return;
    
    // Update existing particles
    this.particles = this.particles.filter(particle => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.2; // gravity
      particle.vx *= 0.98; // air resistance
      particle.life -= 0.02;
      
      return particle.life > 0;
    });
    
    // Stop blasting when all particles are gone
    if (this.particles.length === 0) {
      this.blasting = false;
    }
  },
  
  draw: function() {
    if (!this.blasting) return;
    
    this.particles.forEach(particle => {
      const alpha = particle.life / particle.maxLife;
      
      sctx.save();
      sctx.globalAlpha = alpha;
      
      if (particle.color === 'fire') {
        const hue = 10 + (1 - alpha) * 50;
        sctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
        sctx.shadowBlur = 15;
        sctx.shadowColor = `hsl(${hue}, 100%, 50%)`;
      } else {
        // Explosion colors (orange to white)
        const brightness = 50 + alpha * 50;
        sctx.fillStyle = `hsl(30, 100%, ${brightness}%)`;
        sctx.shadowBlur = 20;
        sctx.shadowColor = `hsl(30, 100%, ${brightness}%)`;
      }
      
      sctx.beginPath();
      sctx.arc(particle.x, particle.y, particle.size * alpha, 0, Math.PI * 2);
      sctx.fill();
      
      sctx.restore();
    });
  }
};

const gnd = {
  sprite: new Image(),
  x: 0,
  y: 0,
  draw: function () {
    this.y = parseFloat(scrn.height - this.sprite.height);
    sctx.drawImage(this.sprite, this.x, this.y);
  },
  update: function () {
    if (state.curr != state.Play) return;
    this.x -= dx;
    this.x = this.x % (this.sprite.width / 2);
  },
};
const bg = {
  sprite: new Image(),
  x: 0,
  y: 0,
  stars: [],
  clouds: [],
  
  init: function() {
    // Create stars for fantasy sky
    for (let i = 0; i < 50; i++) {
      this.stars.push({
        x: Math.random() * scrn.width * 2,
        y: Math.random() * scrn.height * 0.7,
        size: Math.random() * 2 + 0.5,
        twinkle: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.05 + 0.02
      });
    }
    
    // Create fantasy clouds
    for (let i = 0; i < 5; i++) {
      this.clouds.push({
        x: Math.random() * scrn.width * 2,
        y: Math.random() * scrn.height * 0.5 + 50,
        width: Math.random() * 80 + 60,
        height: Math.random() * 30 + 20,
        speed: Math.random() * 0.3 + 0.1,
        opacity: Math.random() * 0.3 + 0.1
      });
    }
  },
  
  draw: function () {
    // Draw fantasy gradient background
    const gradient = sctx.createLinearGradient(0, 0, 0, scrn.height);
    gradient.addColorStop(0, '#0a0e27');    // Deep space blue
    gradient.addColorStop(0.3, '#1e3c72');  // Twilight blue
    gradient.addColorStop(0.6, '#2a5298');  // Magical blue
    gradient.addColorStop(0.8, '#7e57c2');  // Purple haze
    gradient.addColorStop(1, '#b06ab3');    // Fantasy purple
    
    sctx.fillStyle = gradient;
    sctx.fillRect(0, 0, scrn.width, scrn.height);
    
    // Draw twinkling stars
    this.stars.forEach(star => {
      const brightness = Math.sin(star.twinkle) * 0.5 + 0.5;
      sctx.save();
      sctx.globalAlpha = brightness;
      sctx.fillStyle = '#ffffff';
      sctx.shadowBlur = 10;
      sctx.shadowColor = '#ffffff';
      
      sctx.beginPath();
      sctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      sctx.fill();
      
      sctx.restore();
      
      // Update twinkle
      star.twinkle += star.twinkleSpeed;
    });
    
    // Draw fantasy clouds
    this.clouds.forEach(cloud => {
      sctx.save();
      sctx.globalAlpha = cloud.opacity;
      
      // Create cloud gradient
      const cloudGradient = sctx.createRadialGradient(
        cloud.x, cloud.y, 0,
        cloud.x, cloud.y, cloud.width / 2
      );
      cloudGradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
      cloudGradient.addColorStop(0.5, 'rgba(200, 200, 255, 0.4)');
      cloudGradient.addColorStop(1, 'rgba(150, 150, 255, 0.1)');
      
      sctx.fillStyle = cloudGradient;
      
      // Draw cloud with multiple circles for fluffy effect
      for (let i = 0; i < 3; i++) {
        const offsetX = (i - 1) * cloud.width / 3;
        const offsetY = Math.sin(i) * cloud.height / 4;
        sctx.beginPath();
        sctx.arc(
          cloud.x + offsetX, 
          cloud.y + offsetY, 
          cloud.width / 3, 
          0, 
          Math.PI * 2
        );
        sctx.fill();
      }
      
      sctx.restore();
    });
    
    // Draw magical aurora effect
    sctx.save();
    sctx.globalAlpha = 0.2;
    const auroraGradient = sctx.createLinearGradient(0, 0, scrn.width, scrn.height * 0.6);
    auroraGradient.addColorStop(0, 'rgba(0, 255, 150, 0.3)');
    auroraGradient.addColorStop(0.5, 'rgba(150, 0, 255, 0.3)');
    auroraGradient.addColorStop(1, 'rgba(255, 0, 150, 0.3)');
    
    sctx.fillStyle = auroraGradient;
    sctx.fillRect(0, 0, scrn.width, scrn.height * 0.6);
    sctx.restore();
  },
  
  update: function() {
    // Move clouds slowly
    this.clouds.forEach(cloud => {
      cloud.x -= cloud.speed;
      if (cloud.x + cloud.width < 0) {
        cloud.x = scrn.width + cloud.width;
        cloud.y = Math.random() * scrn.height * 0.5 + 50;
      }
    });
    
    // Move stars slowly
    this.stars.forEach(star => {
      star.x -= 0.1;
      if (star.x < 0) {
        star.x = scrn.width;
        star.y = Math.random() * scrn.height * 0.7;
      }
    });
  }
};
const pipe = {
  top: { sprite: new Image() },
  bot: { sprite: new Image() },
  gap: 85,
  moved: true,
  pipes: [],
  draw: function () {
    for (let i = 0; i < this.pipes.length; i++) {
      let p = this.pipes[i];
      
      // Draw fantasy-themed pipes with gradients
      this.drawFantasyPipe(p.x, p.y, true);  // Top pipe
      this.drawFantasyPipe(
        p.x, 
        p.y + 320 + this.gap, 
        false  // Bottom pipe
      );
    }
  },
  
  drawFantasyPipe: function(x, y, isTop) {
    const pipeWidth = 52;  // Fixed pipe width
    const pipeHeight = isTop ? 320 : 320;  // Fixed pipe height
    
    sctx.save();
    
    // Create magical gradient for pipes
    const pipeGradient = sctx.createLinearGradient(x, y, x + pipeWidth, y);
    pipeGradient.addColorStop(0, '#4A0080');      // Deep purple
    pipeGradient.addColorStop(0.3, '#6A0DAD');    // Medium purple  
    pipeGradient.addColorStop(0.6, '#8B008B');    // Dark magenta
    pipeGradient.addColorStop(0.8, '#9932CC');    // Dark orchid
    pipeGradient.addColorStop(1, '#4A0080');      // Deep purple
    
    // Draw main pipe body
    sctx.fillStyle = pipeGradient;
    sctx.fillRect(x, y, pipeWidth, pipeHeight);
    
    // Add magical glow effect
    sctx.shadowBlur = 15;
    sctx.shadowColor = '#9932CC';
    sctx.strokeStyle = 'rgba(153, 50, 204, 0.6)';
    sctx.lineWidth = 2;
    sctx.strokeRect(x, y, pipeWidth, pipeHeight);
    
    // Add decorative patterns
    sctx.shadowBlur = 0;
    this.drawPipeDecorations(x, y, pipeWidth, pipeHeight, isTop);
    
    // Draw pipe cap/rim
    this.drawPipeCap(x, y, pipeWidth, pipeHeight, isTop);
    
    sctx.restore();
  },
  
  drawPipeDecorations: function(x, y, width, height, isTop) {
    // Draw magical symbols/patterns on pipes
    const patternCount = Math.floor(height / 30);
    
    for (let i = 0; i < patternCount; i++) {
      const patternY = y + (i * 30) + 15;
      
      // Create star patterns
      sctx.save();
      sctx.translate(x + width / 2, patternY);
      
      const starGradient = sctx.createRadialGradient(0, 0, 0, 0, 0, 8);
      starGradient.addColorStop(0, 'rgba(255, 215, 0, 0.8)');  // Gold
      starGradient.addColorStop(0.5, 'rgba(255, 165, 0, 0.6)'); // Orange
      starGradient.addColorStop(1, 'rgba(255, 69, 0, 0.3)');   // Red-orange
      
      sctx.fillStyle = starGradient;
      
      // Draw 4-pointed star
      sctx.beginPath();
      for (let j = 0; j < 8; j++) {
        const angle = (j * Math.PI) / 4;
        const radius = j % 2 === 0 ? 8 : 4;
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;
        
        if (j === 0) {
          sctx.moveTo(px, py);
        } else {
          sctx.lineTo(px, py);
        }
      }
      sctx.closePath();
      sctx.fill();
      
      sctx.restore();
    }
  },
  
  drawPipeCap: function(x, y, width, height, isTop) {
    // Draw decorative pipe cap
    const capHeight = 25;
    const capY = isTop ? y + height - capHeight : y;
    
    // Cap gradient
    const capGradient = sctx.createLinearGradient(x, capY, x, capY + capHeight);
    capGradient.addColorStop(0, '#FFD700');      // Gold
    capGradient.addColorStop(0.3, '#FFA500');    // Orange  
    capGradient.addColorStop(0.6, '#FF8C00');    // Dark orange
    capGradient.addColorStop(1, '#FF6347');      // Tomato
    
    sctx.fillStyle = capGradient;
    sctx.fillRect(x, capY, width, capHeight);
    
    // Add rim details
    sctx.strokeStyle = '#8B4513';  // Saddle brown
    sctx.lineWidth = 2;
    sctx.strokeRect(x, capY, width, capHeight);
    
    // Add decorative rivets/bolts
    sctx.fillStyle = '#C0C0C0';  // Silver
    const rivetSize = 3;
    const rivetPositions = [10, width - 10];
    
    rivetPositions.forEach(rivetX => {
      sctx.beginPath();
      sctx.arc(x + rivetX, capY + capHeight / 2, rivetSize, 0, Math.PI * 2);
      sctx.fill();
      
      // Add highlight to rivets
      sctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      sctx.beginPath();
      sctx.arc(x + rivetX - 1, capY + capHeight / 2 - 1, rivetSize / 2, 0, Math.PI * 2);
      sctx.fill();
      sctx.fillStyle = '#C0C0C0';
    });
  },
  
  update: function () {
    if (state.curr != state.Play) return;
    if (frames % 100 == 0) {
      this.pipes.push({
        x: parseFloat(scrn.width),
        y: -210 * Math.min(Math.random() + 1, 1.8),
      });
    }
    this.pipes.forEach((pipe) => {
      pipe.x -= dx;
    });

    if (this.pipes.length && this.pipes[0].x < -52) {  // Use fixed pipe width
      this.pipes.shift();
      this.moved = true;
    }
  },
};
const bird = {
  animations: [
    { sprite: new Image() },
    { sprite: new Image() },
    { sprite: new Image() },
    { sprite: new Image() },
  ],
  rotatation: 0,
  x: 50,
  y: 100,
  speed: 0,
  gravity: 0.125,
  thrust: 3.6,
  frame: 0,
  wingFlap: 0,    // For wing animation
  featherParticles: [], // For feather effects
  
  draw: function () {
    let h = this.animations[this.frame].sprite.height;
    let w = this.animations[this.frame].sprite.width;
    
    sctx.save();
    sctx.translate(this.x, this.y);
    sctx.rotate(this.rotatation * RAD);
    
    // Draw bird body
    sctx.drawImage(this.animations[this.frame].sprite, -w / 2, -h / 2);
    
    // Draw beautiful wings
    this.drawWings(w, h);
    
    // Draw tail feathers
    this.drawTail(w, h);
    
    // Draw crest/head feathers
    this.drawCrest(w, h);
    
    sctx.restore();
    
    // Occasionally drop feathers
    if (state.curr === state.Play && Math.random() < 0.02) {
      this.createFeather();
    }
    
    // Update and draw feather particles
    this.updateFeathers();
  },
  
  drawWings: function(w, h) {
    const wingAngle = Math.sin(this.wingFlap) * 0.8;
    
    // Left wing
    sctx.save();
    sctx.translate(-w/4, 0);
    sctx.rotate(-wingAngle);
    
    // Wing gradient
    const wingGradient = sctx.createLinearGradient(-w/2, -h/3, 0, h/3);
    wingGradient.addColorStop(0, '#FF6B9D');
    wingGradient.addColorStop(0.3, '#FFC75F');
    wingGradient.addColorStop(0.6, '#FF9A00');
    wingGradient.addColorStop(1, '#FF6B9D');
    
    sctx.fillStyle = wingGradient;
    sctx.beginPath();
    sctx.moveTo(0, 0);
    sctx.quadraticCurveTo(-w/2, -h/3, -w/1.5, -h/4);
    sctx.quadraticCurveTo(-w/2, 0, -w/1.5, h/4);
    sctx.quadraticCurveTo(-w/2, h/3, 0, 0);
    sctx.fill();
    
    // Wing details
    sctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    sctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      sctx.beginPath();
      sctx.moveTo(-w/4 - i * 5, -h/6 + i * 3);
      sctx.lineTo(-w/1.3 - i * 3, -h/8 + i * 2);
      sctx.stroke();
    }
    
    sctx.restore();
    
    // Right wing
    sctx.save();
    sctx.translate(w/4, 0);
    sctx.rotate(wingAngle);
    
    sctx.fillStyle = wingGradient;
    sctx.beginPath();
    sctx.moveTo(0, 0);
    sctx.quadraticCurveTo(w/2, -h/3, w/1.5, -h/4);
    sctx.quadraticCurveTo(w/2, 0, w/1.5, h/4);
    sctx.quadraticCurveTo(w/2, h/3, 0, 0);
    sctx.fill();
    
    // Wing details
    for (let i = 0; i < 3; i++) {
      sctx.beginPath();
      sctx.moveTo(w/4 + i * 5, -h/6 + i * 3);
      sctx.lineTo(w/1.3 + i * 3, -h/8 + i * 2);
      sctx.stroke();
    }
    
    sctx.restore();
  },
  
  drawTail: function(w, h) {
    sctx.save();
    sctx.translate(0, h/3);
    
    // Tail feathers gradient
    const tailGradient = sctx.createLinearGradient(0, 0, 0, h/4);
    tailGradient.addColorStop(0, '#FF6B9D');
    tailGradient.addColorStop(0.5, '#FFC75F');
    tailGradient.addColorStop(1, '#FF9A00');
    
    sctx.fillStyle = tailGradient;
    
    // Draw multiple tail feathers
    for (let i = -2; i <= 2; i++) {
      sctx.save();
      sctx.rotate(i * 0.2);
      sctx.beginPath();
      sctx.moveTo(0, 0);
      sctx.quadraticCurveTo(i * 3, h/6, i * 5, h/3);
      sctx.quadraticCurveTo(i * 2, h/6, 0, 0);
      sctx.fill();
      sctx.restore();
    }
    
    sctx.restore();
  },
  
  drawCrest: function(w, h) {
    sctx.save();
    sctx.translate(0, -h/2);
    
    // Crest gradient
    const crestGradient = sctx.createRadialGradient(0, 0, 0, 0, 0, h/6);
    crestGradient.addColorStop(0, '#FF6B9D');
    crestGradient.addColorStop(0.5, '#FFC75F');
    crestGradient.addColorStop(1, '#FF9A00');
    
    sctx.fillStyle = crestGradient;
    
    // Draw crest feathers
    for (let i = -1; i <= 1; i++) {
      sctx.beginPath();
      sctx.moveTo(i * 4, 0);
      sctx.quadraticCurveTo(i * 6, -h/8, i * 4, -h/6);
      sctx.quadraticCurveTo(i * 2, -h/8, i * 4, 0);
      sctx.fill();
    }
    
    sctx.restore();
  },
  
  createFeather: function() {
    const w = parseFloat(this.animations[0].sprite.width);
    const h = parseFloat(this.animations[0].sprite.height);
    
    this.featherParticles.push({
      x: this.x + (Math.random() - 0.5) * w,
      y: this.y + (Math.random() - 0.5) * h,
      vx: (Math.random() - 0.5) * 2,
      vy: Math.random() * 2 + 1,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.2,
      size: Math.random() * 4 + 2,
      life: 1.0,
      color: Math.random() > 0.5 ? '#FF6B9D' : '#FFC75F'
    });
  },
  
  updateFeathers: function() {
    this.featherParticles = this.featherParticles.filter(feather => {
      feather.x += feather.vx;
      feather.y += feather.vy;
      feather.vy += 0.1; // gravity
      feather.rotation += feather.rotationSpeed;
      feather.life -= 0.02;
      
      if (feather.life > 0) {
        sctx.save();
        sctx.globalAlpha = feather.life;
        sctx.translate(feather.x, feather.y);
        sctx.rotate(feather.rotation);
        sctx.fillStyle = feather.color;
        sctx.shadowBlur = 5;
        sctx.shadowColor = feather.color;
        
        // Draw feather shape
        sctx.beginPath();
        sctx.moveTo(0, -feather.size);
        sctx.quadraticCurveTo(feather.size/2, 0, 0, feather.size);
        sctx.quadraticCurveTo(-feather.size/2, 0, 0, -feather.size);
        sctx.fill();
        
        sctx.restore();
        return true;
      }
      return false;
    });
  },
  
  update: function () {
    let r = parseFloat(this.animations[0].sprite.width) / 2;
    
    // Update wing animation
    this.wingFlap += 0.3;
    
    switch (state.curr) {
      case state.getReady:
        this.rotatation = 0;
        this.y += frames % 10 == 0 ? Math.sin(frames * RAD) : 0;
        this.frame += frames % 10 == 0 ? 1 : 0;
        break;
      case state.Play:
        this.frame += frames % 5 == 0 ? 1 : 0;
        this.y += this.speed;
        this.setRotation();
        this.speed += this.gravity;
        
        if (this.y + r >= gnd.y || this.collisioned()) {
          // Trigger blast effect at bird position
          blastParticles.triggerBlast(this.x, this.y);
          state.curr = state.gameOver;
        }

        break;
      case state.gameOver:
        this.frame = 1;
        if (this.y + r < gnd.y) {
          this.y += this.speed;
          this.setRotation();
          this.speed += this.gravity * 2;
        } else {
          this.speed = 0;
          this.y = gnd.y - r;
          this.rotatation = 90;
          if (!SFX.played) {
            SFX.die.play();
            SFX.played = true;
          }
        }

        break;
    }
    this.frame = this.frame % this.animations.length;
  },
  
  flap: function () {
    if (this.y > 0) {
      SFX.flap.play();
      this.speed = -this.thrust;
      // Create extra feathers when flapping
      for (let i = 0; i < 2; i++) {
        this.createFeather();
      }
    }
  },
  
  setRotation: function () {
    if (this.speed <= 0) {
      this.rotatation = Math.max(-25, (-25 * this.speed) / (-1 * this.thrust));
    } else if (this.speed > 0) {
      this.rotatation = Math.min(90, (90 * this.speed) / (this.thrust * 2));
    }
  },
  
  collisioned: function () {
    if (!pipe.pipes.length) return;
    let bird = this.animations[0].sprite;
    let x = pipe.pipes[0].x;
    let y = pipe.pipes[0].y;
    let r = bird.height / 4 + bird.width / 4;
    let roof = y + 320;  // Use fixed pipe height
    let floor = roof + pipe.gap;
    let w = 52;  // Use fixed pipe width
    if (this.x + r >= x) {
      if (this.x + r < x + w) {
        if (this.y - r <= roof || this.y + r >= floor) {
          SFX.hit.play();
          return true;
        }
      } else if (pipe.moved) {
        UI.score.curr++;
        SFX.score.play();
        pipe.moved = false;
      }
    }
  },
};
const UI = {
  getReady: { sprite: new Image() },
  gameOver: { sprite: new Image() },
  tap: [{ sprite: new Image() }, { sprite: new Image() }],
  score: {
    curr: 0,
    best: 0,
  },
  x: 0,
  y: 0,
  tx: 0,
  ty: 0,
  frame: 0,
  draw: function () {
    switch (state.curr) {
      case state.getReady:
        this.y = parseFloat(scrn.height - this.getReady.sprite.height) / 2;
        this.x = parseFloat(scrn.width - this.getReady.sprite.width) / 2;
        this.tx = parseFloat(scrn.width - this.tap[0].sprite.width) / 2;
        this.ty =
          this.y + this.getReady.sprite.height - this.tap[0].sprite.height;
        sctx.drawImage(this.getReady.sprite, this.x, this.y);
        sctx.drawImage(this.tap[this.frame].sprite, this.tx, this.ty);
        break;
      case state.gameOver:
        this.y = parseFloat(scrn.height - this.gameOver.sprite.height) / 2;
        this.x = parseFloat(scrn.width - this.gameOver.sprite.width) / 2;
        this.tx = parseFloat(scrn.width - this.tap[0].sprite.width) / 2;
        this.ty =
          this.y + this.gameOver.sprite.height - this.tap[0].sprite.height;
        sctx.drawImage(this.gameOver.sprite, this.x, this.y);
        sctx.drawImage(this.tap[this.frame].sprite, this.tx, this.ty);
        break;
    }
    this.drawScore();
  },
  drawScore: function () {
    switch (state.curr) {
      case state.Play:
        // Colorful score with gradient effect
        sctx.lineWidth = "3";
        sctx.font = "35px Squada One";
        
        // Create gradient for score text
        const scoreGradient = sctx.createLinearGradient(
          scrn.width / 2 - 30, 20, 
          scrn.width / 2 + 30, 60
        );
        scoreGradient.addColorStop(0, '#FFD700');  // Gold
        scoreGradient.addColorStop(0.5, '#FFA500'); // Orange
        scoreGradient.addColorStop(1, '#FF6B6B');  // Coral
        
        sctx.fillStyle = scoreGradient;
        sctx.strokeStyle = '#4A0080';  // Purple outline
        
        sctx.fillText(this.score.curr, scrn.width / 2 - 5, 50);
        sctx.strokeText(this.score.curr, scrn.width / 2 - 5, 50);
        break;
      case state.gameOver:
        sctx.lineWidth = "3";
        sctx.font = "40px Squada One";
        
        // Create gradients for game over text
        const scoreTextGradient = sctx.createLinearGradient(
          scrn.width / 2 - 100, scrn.height / 2 - 20,
          scrn.width / 2 + 50, scrn.height / 2 + 20
        );
        scoreTextGradient.addColorStop(0, '#00CED1');  // Dark Turquoise
        scoreTextGradient.addColorStop(0.5, '#9370DB'); // Medium Purple
        scoreTextGradient.addColorStop(1, '#FF1493');  // Deep Pink
        
        const bestTextGradient = sctx.createLinearGradient(
          scrn.width / 2 - 100, scrn.height / 2 + 10,
          scrn.width / 2 + 50, scrn.height / 2 + 50
        );
        bestTextGradient.addColorStop(0, '#FFD700');  // Gold
        bestTextGradient.addColorStop(0.5, '#FFA500'); // Orange
        bestTextGradient.addColorStop(1, '#FF4500');  // Orange Red
        
        let sc = `SCORE :     ${this.score.curr}`;
        try {
          this.score.best = Math.max(
            this.score.curr,
            localStorage.getItem("best")
          );
          localStorage.setItem("best", this.score.best);
          let bs = `BEST  :     ${this.score.best}`;
          
          // Draw SCORE text with colorful gradient
          sctx.fillStyle = scoreTextGradient;
          sctx.strokeStyle = '#2C003E';  // Dark purple outline
          sctx.fillText(sc, scrn.width / 2 - 80, scrn.height / 2 + 0);
          sctx.strokeText(sc, scrn.width / 2 - 80, scrn.height / 2 + 0);
          
          // Draw BEST text with golden gradient
          sctx.fillStyle = bestTextGradient;
          sctx.strokeStyle = '#8B0000';  // Dark red outline
          sctx.fillText(bs, scrn.width / 2 - 80, scrn.height / 2 + 30);
          sctx.strokeText(bs, scrn.width / 2 - 80, scrn.height / 2 + 30);
        } catch (e) {
          sctx.fillStyle = scoreTextGradient;
          sctx.strokeStyle = '#2C003E';
          sctx.fillText(sc, scrn.width / 2 - 85, scrn.height / 2 + 15);
          sctx.strokeText(sc, scrn.width / 2 - 85, scrn.height / 2 + 15);
        }

        break;
    }
  },
  update: function () {
    if (state.curr == state.Play) return;
    this.frame += frames % 10 == 0 ? 1 : 0;
    this.frame = this.frame % this.tap.length;
  },
};

gnd.sprite.src = "img/ground.png";
pipe.top.sprite.src = "img/toppipe.png";
pipe.bot.sprite.src = "img/botpipe.png";
UI.gameOver.sprite.src = "img/go.png";
UI.getReady.sprite.src = "img/getready.png";
UI.tap[0].sprite.src = "img/tap/t0.png";
UI.tap[1].sprite.src = "img/tap/t1.png";
bird.animations[0].sprite.src = "img/bird/b0.png";
bird.animations[1].sprite.src = "img/bird/b1.png";
bird.animations[2].sprite.src = "img/bird/b2.png";
bird.animations[3].sprite.src = "img/bird/b0.png";

// Initialize fantasy background
bg.init();
SFX.start.src = "sfx/start.wav";
SFX.flap.src = "sfx/flap.wav";
SFX.score.src = "sfx/score.wav";
SFX.hit.src = "sfx/hit.wav";
SFX.die.src = "sfx/die.wav";

// Initialize new sound system
generateSounds();

function gameLoop() {
  update();
  draw();
  frames++;
}

function update() {
  bird.update();
  gnd.update();
  pipe.update();
  UI.update();
  fireParticles.update();
  blastParticles.update();
  bg.update();
}

function draw() {
  bg.draw();
  pipe.draw();

  fireParticles.draw();
  blastParticles.draw();
  bird.draw();
  gnd.draw();
  UI.draw();
}

setInterval(gameLoop, 20);
