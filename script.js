// Form 2 KSSM Mathematics Chapters
const chapters = [
    { id: 1, name: "Patterns and Sequences" },
    { id: 2, name: "Factorisation and Algebraic Fractions" },
    { id: 3, name: "Algebraic Formulae" },
    { id: 4, name: "Polygons" },
    { id: 5, name: "Circles" },
    { id: 6, name: "3D Geometrical Shapes" },
    { id: 7, name: "Coordinates" },
    { id: 8, name: "Graphs of Functions" },
    { id: 9, name: "Speed and Acceleration" },
    { id: 10, name: "Gradient of a Straight Line" },
    { id: 11, name: "Isometric Transformations" },
    { id: 12, name: "Measures of Central Tendencies" },
    { id: 13, name: "Simple Probability" }
];

// Data Storage Keys
const STORAGE_KEY = 'mathTrackPro_studentData';

// Initialize student data from localStorage or use empty array
let studentData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// Provide some mock data if it's the very first time using the app
if (studentData.length === 0 && !localStorage.getItem('mathTrackPro_initialized')) {
    studentData = [
        { chapterId: 1, score: 85, date: "2023-03-10" },
        { chapterId: 2, score: 72, date: "2023-04-05" },
        { chapterId: 3, score: 90, date: "2023-04-20" }
    ];
    localStorage.setItem('mathTrackPro_initialized', 'true');
    saveData();
}

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(studentData));
}

// DOM Elements
const chapterListContainer = document.getElementById('chapter-list-container');
const chapterSelect = document.getElementById('chapter-select');
const addMarkBtn = document.getElementById('add-mark-btn');
const addMarkModal = document.getElementById('add-mark-modal');
const closeModalBtns = document.querySelectorAll('.close-modal');
const addMarkForm = document.getElementById('add-mark-form');
const overallAverageEl = document.getElementById('overall-average');
const chaptersMasteredEl = document.getElementById('chapters-mastered');
let performanceChartInstance = null;

// Initialize Application
function init() {
    populateChapterSelect();
    updateDashboard();
    setupEventListeners();
    
    // Set today's date as default in form
    document.getElementById('date-input').valueAsDate = new Date();
}

// Setup Event Listeners
function setupEventListeners() {
    addMarkBtn.addEventListener('click', () => {
        addMarkModal.classList.add('active');
    });

    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            addMarkModal.classList.remove('active');
        });
    });

    // Close modal on outside click
    addMarkModal.addEventListener('click', (e) => {
        if (e.target === addMarkModal) {
            addMarkModal.classList.remove('active');
        }
    });

    addMarkForm.addEventListener('submit', handleAddMark);
}

// Populate the select dropdown in the modal
function populateChapterSelect() {
    chapters.forEach(chapter => {
        const option = document.createElement('option');
        option.value = chapter.id;
        option.textContent = `Chapter ${chapter.id}: ${chapter.name}`;
        chapterSelect.appendChild(option);
    });
}

// Handle form submission
function handleAddMark(e) {
    e.preventDefault();
    
    const chapterId = parseInt(document.getElementById('chapter-select').value);
    const score = parseInt(document.getElementById('mark-input').value);
    const date = document.getElementById('date-input').value;

    if (!chapterId || isNaN(score) || !date) return;

    // Add new data (or update existing)
    const existingIndex = studentData.findIndex(d => d.chapterId === chapterId);
    if (existingIndex > -1) {
        studentData[existingIndex] = { chapterId, score, date };
    } else {
        studentData.push({ chapterId, score, date });
    }

    // Sort by date
    studentData.sort((a, b) => new Date(a.date) - new Date(b.date));

    // Save to localStorage
    saveData();

    // Update UI
    updateDashboard();
    
    // Reset form and close modal
    addMarkForm.reset();
    document.getElementById('date-input').valueAsDate = new Date();
    addMarkModal.classList.remove('active');
}

// Update all dashboard components
function updateDashboard() {
    updateStats();
    renderChapterList();
    renderChart();
}

// Update statistical cards
function updateStats() {
    if (studentData.length === 0) {
        overallAverageEl.textContent = '0%';
        chaptersMasteredEl.textContent = '0';
        return;
    }

    const totalScore = studentData.reduce((sum, item) => sum + item.score, 0);
    const average = Math.round(totalScore / studentData.length);
    
    overallAverageEl.textContent = `${average}%`;
    
    // Count mastered chapters (score >= 80%)
    const mastered = studentData.filter(item => item.score >= 80).length;
    chaptersMasteredEl.textContent = mastered;
}

// Determine CSS class based on score
function getScoreClass(score) {
    if (score >= 80) return 'score-excellent';
    if (score >= 60) return 'score-good';
    if (score >= 40) return 'score-average';
    return 'score-poor';
}

// Render the list of chapters
function renderChapterList() {
    chapterListContainer.innerHTML = '';
    
    // Sort data by newest first for the list
    const sortedData = [...studentData].sort((a, b) => new Date(b.date) - new Date(a.date));

    sortedData.forEach(item => {
        const chapter = chapters.find(c => c.id === item.chapterId);
        if (!chapter) return;

        const dateObj = new Date(item.date);
        const dateStr = dateObj.toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' });

        const div = document.createElement('div');
        div.className = 'chapter-item';
        div.innerHTML = `
            <div class="chapter-info">
                <h4>Ch ${chapter.id}: ${chapter.name}</h4>
                <p>Completed on ${dateStr}</p>
            </div>
            <div class="chapter-score ${getScoreClass(item.score)}">
                ${item.score}%
            </div>
        `;
        chapterListContainer.appendChild(div);
    });

    if (sortedData.length === 0) {
        chapterListContainer.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 1rem;">No marks recorded yet.</p>';
    }
}

// Render Chart.js
function renderChart() {
    const ctx = document.getElementById('performanceChart').getContext('2d');
    
    // Sort chronologically for chart
    const chartData = [...studentData].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    const labels = chartData.map(item => `Ch ${item.chapterId}`);
    const dataPoints = chartData.map(item => item.score);

    if (performanceChartInstance) {
        performanceChartInstance.destroy();
    }

    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = "'Inter', sans-serif";

    performanceChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Score (%)',
                data: dataPoints,
                borderColor: '#8b5cf6',
                backgroundColor: 'rgba(139, 92, 246, 0.2)',
                borderWidth: 3,
                pointBackgroundColor: '#3b82f6',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    padding: 12,
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return `Score: ${context.raw}%`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        drawBorder: false
                    },
                    ticks: {
                        stepSize: 20
                    }
                },
                x: {
                    grid: {
                        display: false,
                        drawBorder: false
                    }
                }
            }
        }
    });
}

// Run initialization
document.addEventListener('DOMContentLoaded', init);
