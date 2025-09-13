class TargetShooterGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.crosshair = document.getElementById('crosshair');
        
        // Game state
        this.gameState = 'menu'; // 'menu', 'playing', 'paused', 'gameOver'
        this.score = 0;
        this.targetsHit = 0;
        this.shotsFired = 0;
        this.timeLeft = 60;
        this.gameTimer = null;
        this.spawnTimer = null;
        
        // Game objects
        this.targets = [];
        this.particles = [];
        this.muzzleFlashes = [];
        
        // Game settings
        this.targetSpawnRate = 1500; // milliseconds
        this.targetTypes = [
            { color: '#ff4757', points: 10, size: 40, speed: 2, weight: 60 },
            { color: '#3742fa', points: 20, size: 35, speed: 3, weight: 30 },
            { color: '#ffd93d', points: 50, size: 30, speed: 4, weight: 10 }
        ];
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.setupCanvas();
        this.gameLoop();
    }
    
    setupCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = 800;
        this.canvas.height = 600;
    }
    
    setupEventListeners() {
        // Button events
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetGame());
        document.getElementById('playAgainBtn').addEventListener('click', () => this.startGame());
        
        // Mouse events for shooting
        this.canvas.addEventListener('click', (e) => this.shoot(e));
        this.canvas.addEventListener('mousemove', (e) => this.updateCrosshair(e));
        
        // Hide cursor when over canvas
        this.canvas.addEventListener('mouseenter', () => {
            this.canvas.style.cursor = 'none';
            this.crosshair.style.display = 'block';
        });
        
        this.canvas.addEventListener('mouseleave', () => {
            this.canvas.style.cursor = 'default';
            this.crosshair.style.display = 'none';
        });
    }
    
    updateCrosshair(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Position crosshair relative to the page, accounting for scroll
        this.crosshair.style.left = (e.clientX - 15) + 'px';
        this.crosshair.style.top = (e.clientY - 15) + 'px';
    }
    
    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.targetsHit = 0;
        this.shotsFired = 0;
        this.timeLeft = 60;
        this.targets = [];
        this.particles = [];
        this.muzzleFlashes = [];
        
        this.updateUI();
        this.hideGameOverScreen();
        
        // Start timers
        this.gameTimer = setInterval(() => {
            this.timeLeft--;
            this.updateUI();
            
            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }, 1000);
        
        this.spawnTimer = setInterval(() => {
            this.spawnTarget();
        }, this.targetSpawnRate);
        
        // Update button states
        document.getElementById('startBtn').disabled = true;
        document.getElementById('pauseBtn').disabled = false;
    }
    
    togglePause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            clearInterval(this.gameTimer);
            clearInterval(this.spawnTimer);
            document.getElementById('pauseBtn').textContent = 'RESUME';
        } else if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.gameTimer = setInterval(() => {
                this.timeLeft--;
                this.updateUI();
                
                if (this.timeLeft <= 0) {
                    this.endGame();
                }
            }, 1000);
            
            this.spawnTimer = setInterval(() => {
                this.spawnTarget();
            }, this.targetSpawnRate);
            
            document.getElementById('pauseBtn').textContent = 'PAUSE';
        }
    }
    
    resetGame() {
        this.gameState = 'menu';
        clearInterval(this.gameTimer);
        clearInterval(this.spawnTimer);
        
        this.score = 0;
        this.targetsHit = 0;
        this.shotsFired = 0;
        this.timeLeft = 60;
        this.targets = [];
        this.particles = [];
        this.muzzleFlashes = [];
        
        this.updateUI();
        this.hideGameOverScreen();
        
        // Reset button states
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
        document.getElementById('pauseBtn').textContent = 'PAUSE';
    }
    
    endGame() {
        this.gameState = 'gameOver';
        clearInterval(this.gameTimer);
        clearInterval(this.spawnTimer);
        
        // Calculate accuracy
        const accuracy = this.shotsFired > 0 ? Math.round((this.targetsHit / this.shotsFired) * 100) : 0;
        
        // Determine win/lose condition
        const isWinner = this.targetsHit >= 40;
        
        // Update game over screen
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('finalTargetsHit').textContent = this.targetsHit;
        document.getElementById('accuracy').textContent = accuracy + '%';
        
        // Update game result
        this.updateGameResult(isWinner);
        
        this.showGameOverScreen();
        
        // Reset button states
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
        document.getElementById('pauseBtn').textContent = 'PAUSE';
    }
    
    spawnTarget() {
        if (this.gameState !== 'playing') return;
        
        // Select random target type based on weight
        const random = Math.random() * 100;
        let targetType = this.targetTypes[0]; // default to red
        
        let weightSum = 0;
        for (let type of this.targetTypes) {
            weightSum += type.weight;
            if (random <= weightSum) {
                targetType = type;
                break;
            }
        }
        
        // Random spawn position (from edges)
        let x, y, vx, vy;
        const edge = Math.floor(Math.random() * 4);
        
        switch (edge) {
            case 0: // Top
                x = Math.random() * this.canvas.width;
                y = -targetType.size;
                vx = (Math.random() - 0.5) * targetType.speed;
                vy = Math.random() * targetType.speed + 1;
                break;
            case 1: // Right
                x = this.canvas.width + targetType.size;
                y = Math.random() * this.canvas.height;
                vx = -Math.random() * targetType.speed - 1;
                vy = (Math.random() - 0.5) * targetType.speed;
                break;
            case 2: // Bottom
                x = Math.random() * this.canvas.width;
                y = this.canvas.height + targetType.size;
                vx = (Math.random() - 0.5) * targetType.speed;
                vy = -Math.random() * targetType.speed - 1;
                break;
            case 3: // Left
                x = -targetType.size;
                y = Math.random() * this.canvas.height;
                vx = Math.random() * targetType.speed + 1;
                vy = (Math.random() - 0.5) * targetType.speed;
                break;
        }
        
        const target = {
            x: x,
            y: y,
            vx: vx,
            vy: vy,
            size: targetType.size,
            color: targetType.color,
            points: targetType.points,
            life: 1.0,
            fadeOut: false
        };
        
        this.targets.push(target);
    }
    
    shoot(e) {
        if (this.gameState !== 'playing') return;
        
        const rect = this.canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;
        
        this.shotsFired++;
        
        // Create muzzle flash effect
        this.createMuzzleFlash(clickX, clickY);
        
        // Check for target hits
        let hitTarget = false;
        for (let i = this.targets.length - 1; i >= 0; i--) {
            const target = this.targets[i];
            const distance = Math.sqrt(
                Math.pow(clickX - target.x, 2) + Math.pow(clickY - target.y, 2)
            );
            
            if (distance <= target.size / 2) {
                // Hit!
                hitTarget = true;
                this.score += target.points;
                this.targetsHit++;
                
                // Create hit particles
                this.createHitParticles(target.x, target.y, target.color);
                
                // Remove target
                this.targets.splice(i, 1);
                
                this.updateUI();
                break;
            }
        }
        
        // Play sound effect (if implemented)
        this.playShootSound(hitTarget);
    }
    
    createMuzzleFlash(x, y) {
        const flash = {
            x: x,
            y: y,
            size: 30,
            life: 1.0,
            type: 'muzzleFlash'
        };
        this.muzzleFlashes.push(flash);
    }
    
    createHitParticles(x, y, color) {
        for (let i = 0; i < 8; i++) {
            const particle = {
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                size: Math.random() * 4 + 2,
                color: color,
                life: 1.0,
                type: 'hit'
            };
            this.particles.push(particle);
        }
    }
    
    playShootSound(hit) {
        // Create audio context for sound effects
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            if (hit) {
                // Hit sound - higher pitch
                oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.1);
            } else {
                // Miss sound - lower pitch
                oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.1);
            }
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (e) {
            // Audio not supported or blocked
        }
    }
    
    updateTargets() {
        for (let i = this.targets.length - 1; i >= 0; i--) {
            const target = this.targets[i];
            
            // Update position
            target.x += target.vx;
            target.y += target.vy;
            
            // Remove targets that are off screen
            if (target.x < -target.size || target.x > this.canvas.width + target.size ||
                target.y < -target.size || target.y > this.canvas.height + target.size) {
                this.targets.splice(i, 1);
            }
        }
    }
    
    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= 0.02;
            
            if (particle.type === 'hit') {
                particle.vy += 0.3; // gravity
                particle.vx *= 0.98; // air resistance
            }
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    updateMuzzleFlashes() {
        for (let i = this.muzzleFlashes.length - 1; i >= 0; i--) {
            const flash = this.muzzleFlashes[i];
            flash.life -= 0.1;
            
            if (flash.life <= 0) {
                this.muzzleFlashes.splice(i, 1);
            }
        }
    }
    
    render() {
        // Clear canvas
        this.ctx.fillStyle = 'rgba(15, 15, 35, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw targets
        this.targets.forEach(target => {
            this.ctx.save();
            this.ctx.globalAlpha = target.life;
            
            // Draw target with gradient
            const gradient = this.ctx.createRadialGradient(
                target.x, target.y, 0,
                target.x, target.y, target.size / 2
            );
            gradient.addColorStop(0, target.color);
            gradient.addColorStop(1, this.darkenColor(target.color, 0.5));
            
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(target.x, target.y, target.size / 2, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Draw target rings
            this.ctx.strokeStyle = 'white';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(target.x, target.y, target.size / 2, 0, Math.PI * 2);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.arc(target.x, target.y, target.size / 4, 0, Math.PI * 2);
            this.ctx.stroke();
            
            this.ctx.restore();
        });
        
        // Draw particles
        this.particles.forEach(particle => {
            this.ctx.save();
            this.ctx.globalAlpha = particle.life;
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
        
        // Draw muzzle flashes
        this.muzzleFlashes.forEach(flash => {
            this.ctx.save();
            this.ctx.globalAlpha = flash.life;
            
            const gradient = this.ctx.createRadialGradient(
                flash.x, flash.y, 0,
                flash.x, flash.y, flash.size
            );
            gradient.addColorStop(0, '#ffffff');
            gradient.addColorStop(0.5, '#ffd93d');
            gradient.addColorStop(1, 'transparent');
            
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(flash.x, flash.y, flash.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
    }
    
    darkenColor(color, factor) {
        // Simple color darkening function
        const hex = color.replace('#', '');
        const r = Math.floor(parseInt(hex.substr(0, 2), 16) * factor);
        const g = Math.floor(parseInt(hex.substr(2, 2), 16) * factor);
        const b = Math.floor(parseInt(hex.substr(4, 2), 16) * factor);
        
        return `rgb(${r}, ${g}, ${b})`;
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('targets-hit').textContent = this.targetsHit;
        document.getElementById('timer').textContent = this.timeLeft;
    }
    
    showGameOverScreen() {
        document.getElementById('gameOverScreen').classList.remove('hidden');
    }
    
    hideGameOverScreen() {
        document.getElementById('gameOverScreen').classList.add('hidden');
    }
    
    updateGameResult(isWinner) {
        const gameOverContent = document.querySelector('.game-over-content');
        const resultElement = document.getElementById('gameResult');
        const linkElement = document.getElementById('winnerLink');
        
        if (isWinner) {
            // Player won - show congratulations and link
            resultElement.textContent = 'CONGRATULATIONS! YOU WIN!';
            resultElement.style.color = '#4ecdc4';
            linkElement.style.display = 'block';
            linkElement.href = 'https://docs.google.com/presentation/d/18YR85QE_csaKCXwGf21bLEU4Fvfn-uRmYC_XkTGCu0Q/present?usp=sharing';
        } else {
            // Player lost
            resultElement.textContent = 'GAME OVER - YOU LOSE!';
            resultElement.style.color = '#ff4757';
            linkElement.style.display = 'none';
        }
    }
    
    gameLoop() {
        if (this.gameState === 'playing') {
            this.updateTargets();
            this.updateParticles();
            this.updateMuzzleFlashes();
        }
        
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const game = new TargetShooterGame();
});
