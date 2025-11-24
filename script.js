// Brainwave Visualization
const canvas = document.getElementById('brainwaveCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
function resizeCanvas() {
    const container = canvas.parentElement;
    canvas.width = Math.min(500, container.clientWidth - 40);
    canvas.height = (canvas.width * 0.8);
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Brainwave parameters
const brainwaves = [
    { frequency: 0.02, amplitude: 30, color: '#4CAF50', name: 'Alpha' },
    { frequency: 0.03, amplitude: 25, color: '#FFD600', name: 'Beta' },
    { frequency: 0.015, amplitude: 35, color: '#E3F2FD', name: 'Theta' },
    { frequency: 0.025, amplitude: 20, color: '#81C784', name: 'Gamma' }
];

let time = 0;
const centerY = canvas.height / 2;

function drawBrainwave() {
    // Clear canvas with semi-transparent background for trail effect
    ctx.fillStyle = 'rgba(40, 53, 147, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw brain outline
    const brainX = canvas.width / 2;
    const brainY = canvas.height / 2;
    const brainWidth = canvas.width * 0.4;
    const brainHeight = canvas.height * 0.5;
    
    ctx.strokeStyle = 'rgba(227, 242, 253, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(brainX, brainY, brainWidth / 2, brainHeight / 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    
    // Draw brainwave patterns
    brainwaves.forEach((wave, index) => {
        ctx.strokeStyle = wave.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        const offsetY = (index - 1.5) * 40;
        const points = [];
        
        for (let x = 0; x < canvas.width; x += 2) {
            const normalizedX = x / canvas.width;
            const waveValue = Math.sin((x * wave.frequency) + (time * 0.01 * (index + 1)));
            const y = centerY + offsetY + (waveValue * wave.amplitude);
            points.push({ x, y });
        }
        
        // Draw smooth curve
        for (let i = 0; i < points.length - 1; i++) {
            if (i === 0) {
                ctx.moveTo(points[i].x, points[i].y);
            } else {
                const cp1x = points[i].x;
                const cp1y = points[i].y;
                const cp2x = points[i].x;
                const cp2y = points[i].y;
                const x = points[i + 1].x;
                const y = points[i + 1].y;
                ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y);
            }
        }
        
        ctx.stroke();
        
        // Add glow effect
        ctx.shadowBlur = 10;
        ctx.shadowColor = wave.color;
        ctx.stroke();
        ctx.shadowBlur = 0;
    });
    
    // Draw neural connection points
    const numPoints = 8;
    for (let i = 0; i < numPoints; i++) {
        const angle = (i / numPoints) * Math.PI * 2 + time * 0.005;
        const radius = brainWidth * 0.35;
        const x = brainX + Math.cos(angle) * radius;
        const y = brainY + Math.sin(angle) * radius;
        
        ctx.fillStyle = '#FFD600';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw connections
        if (i > 0) {
            const prevAngle = ((i - 1) / numPoints) * Math.PI * 2 + time * 0.005;
            const prevX = brainX + Math.cos(prevAngle) * radius;
            const prevY = brainY + Math.sin(prevAngle) * radius;
            
            ctx.strokeStyle = 'rgba(255, 214, 0, 0.3)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(x, y);
            ctx.stroke();
        }
    }
    
    time++;
    requestAnimationFrame(drawBrainwave);
}

// Start animation
drawBrainwave();

// Progress Tracking Animation
function animateProgress() {
    const progressCircles = document.querySelectorAll('.progress-circle');
    
    progressCircles.forEach(circle => {
        const value = parseInt(circle.getAttribute('data-value'));
        const progressRing = circle.querySelector('.progress-ring-progress');
        const progressValue = circle.querySelector('.progress-value');
        
        if (progressRing) {
            const circumference = 2 * Math.PI * 54;
            const offset = circumference - (value / 100) * circumference;
            
            // Animate on scroll into view
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        progressRing.style.strokeDashoffset = offset;
                        progressValue.textContent = '0%';
                        
                        // Animate value counter
                        let current = 0;
                        const increment = value / 50;
                        const timer = setInterval(() => {
                            current += increment;
                            if (current >= value) {
                                current = value;
                                clearInterval(timer);
                            }
                            progressValue.textContent = Math.round(current) + '%';
                        }, 30);
                        
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });
            
            observer.observe(circle);
        }
    });
}

// Initialize progress animation when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', animateProgress);
} else {
    animateProgress();
}

