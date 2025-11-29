// Global variables
let playsData = [];
let currentView = 'overview';

// Load plays data
async function loadPlaysData() {
    try {
        const response = await fetch('plays_analysis.json');
        playsData = await response.json();
        initializeApp();
    } catch (error) {
        console.error('Error loading plays data:', error);
        document.querySelector('.content').innerHTML = '<p>Error loading data. Please ensure plays_analysis.json is in the same directory.</p>';
    }
}

// Initialize application
function initializeApp() {
    renderOverview();
    renderWordClouds();
    populateComparisonSelectors();
}

// Show/hide views
function showView(viewName) {
    // Update navigation
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // Update views
    document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
    document.getElementById(viewName).classList.add('active');

    currentView = viewName;
}

// Render overview grid
function renderOverview() {
    const grid = document.getElementById('playGrid');
    grid.innerHTML = '';

    playsData.forEach((play, index) => {
        const sentimentClass = getSentimentClass(play.sentiment.compound);
        const sentimentLabel = getSentimentLabel(play.sentiment.compound);

        const card = document.createElement('div');
        card.className = 'play-card';
        card.innerHTML = `
            <h3>${play.title}</h3>
            <p class="author">by ${play.author}${play.translator ? ` (trans. ${play.translator})` : ''}</p>
            <div class="metric">
                <span class="metric-label">Word Count:</span>
                <span class="metric-value">${play.word_count.toLocaleString()}</span>
            </div>
            <div class="metric">
                <span class="metric-label">Lexical Diversity:</span>
                <span class="metric-value">${(play.lexical_diversity * 100).toFixed(2)}%</span>
            </div>
            <div class="metric">
                <span class="metric-label">Sentiment:</span>
                <span class="metric-value">${play.sentiment.compound.toFixed(3)}</span>
            </div>
            <span class="sentiment-badge sentiment-${sentimentClass}">${sentimentLabel}</span>
        `;

        card.onclick = () => {
            showView('wordclouds');
            document.querySelector('.nav-btn:nth-child(2)').classList.add('active');
            scrollToWordCloud(index);
        };

        grid.appendChild(card);
    });
}

// Render all word clouds
function renderWordClouds() {
    const container = document.getElementById('wordcloudList');
    container.innerHTML = '';

    playsData.forEach((play, index) => {
        const section = document.createElement('div');
        section.className = 'wordcloud-container';
        section.id = `wordcloud-${index}`;

        section.innerHTML = `
            <h3>${play.title}</h3>
            <p class="author">by ${play.author}</p>
            <canvas id="canvas-${index}" class="wordcloud-canvas"></canvas>
        `;

        container.appendChild(section);

        // Render word cloud after DOM is ready
        setTimeout(() => renderWordCloud(`canvas-${index}`, play.top_words, play.sentiment.compound), 100);
    });
}

// Render individual word cloud
function renderWordCloud(canvasId, words, sentiment) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    // Convert word frequency object to array format for wordcloud2
    const wordList = Object.entries(words).map(([word, freq]) => [word, freq]);

    // Determine color based on sentiment
    const getColor = () => {
        if (sentiment > 0.05) {
            // Positive sentiment - blue/purple tones
            return `hsl(${Math.random() * 60 + 220}, 70%, ${Math.random() * 30 + 40}%)`;
        } else if (sentiment < -0.05) {
            // Negative sentiment - red/orange tones
            return `hsl(${Math.random() * 30}, 70%, ${Math.random() * 30 + 40}%)`;
        } else {
            // Neutral - mixed colors
            return `hsl(${Math.random() * 360}, 60%, ${Math.random() * 30 + 40}%)`;
        }
    };

    // Create word cloud
    WordCloud(canvas, {
        list: wordList,
        gridSize: 8,
        weightFactor: function(size) {
            return Math.pow(size, 0.7) * 0.8;
        },
        fontFamily: 'Times New Roman, serif',
        color: getColor,
        rotateRatio: 0.3,
        rotationSteps: 2,
        backgroundColor: '#ffffff',
        drawOutOfBound: false,
        shrinkToFit: true
    });
}

// Populate comparison selectors
function populateComparisonSelectors() {
    const select1 = document.getElementById('play1Select');
    const select2 = document.getElementById('play2Select');

    playsData.forEach((play, index) => {
        const option1 = document.createElement('option');
        option1.value = index;
        option1.textContent = `${play.title} - ${play.author}`;
        select1.appendChild(option1);

        const option2 = document.createElement('option');
        option2.value = index;
        option2.textContent = `${play.title} - ${play.author}`;
        select2.appendChild(option2);
    });
}

// Update comparison view
function updateComparison() {
    const play1Index = document.getElementById('play1Select').value;
    const play2Index = document.getElementById('play2Select').value;

    if (!play1Index || !play2Index) {
        document.getElementById('comparisonContent').innerHTML = '<p>Please select two plays to compare.</p>';
        return;
    }

    const play1 = playsData[play1Index];
    const play2 = playsData[play2Index];

    const content = document.getElementById('comparisonContent');
    content.innerHTML = `
        <div class="comparison-grid">
            <div class="comparison-panel">
                <h3>${play1.title}</h3>
                <p class="author">by ${play1.author}</p>
                <canvas id="compare-canvas-1" class="wordcloud-canvas"></canvas>
                <div class="metric">
                    <span class="metric-label">Word Count:</span>
                    <span class="metric-value">${play1.word_count.toLocaleString()}</span>
                </div>
                <div class="metric">
                    <span class="metric-label">Lexical Diversity:</span>
                    <span class="metric-value">${(play1.lexical_diversity * 100).toFixed(2)}%</span>
                </div>
                <div class="metric">
                    <span class="metric-label">Sentiment (Compound):</span>
                    <span class="metric-value">${play1.sentiment.compound.toFixed(3)}</span>
                </div>
            </div>
            <div class="comparison-panel">
                <h3>${play2.title}</h3>
                <p class="author">by ${play2.author}</p>
                <canvas id="compare-canvas-2" class="wordcloud-canvas"></canvas>
                <div class="metric">
                    <span class="metric-label">Word Count:</span>
                    <span class="metric-value">${play2.word_count.toLocaleString()}</span>
                </div>
                <div class="metric">
                    <span class="metric-label">Lexical Diversity:</span>
                    <span class="metric-value">${(play2.lexical_diversity * 100).toFixed(2)}%</span>
                </div>
                <div class="metric">
                    <span class="metric-label">Sentiment (Compound):</span>
                    <span class="metric-value">${play2.sentiment.compound.toFixed(3)}</span>
                </div>
            </div>
        </div>

        <div class="chart-container">
            <h3>Metrics Comparison</h3>
            <canvas id="metricsChart"></canvas>
        </div>

        <div class="chart-container">
            <h3>Sentiment Analysis Comparison</h3>
            <canvas id="sentimentChart"></canvas>
        </div>
    `;

    // Render word clouds
    setTimeout(() => {
        renderWordCloud('compare-canvas-1', play1.top_words, play1.sentiment.compound);
        renderWordCloud('compare-canvas-2', play2.top_words, play2.sentiment.compound);
        renderComparisonCharts(play1, play2);
    }, 100);
}

// Render comparison charts
function renderComparisonCharts(play1, play2) {
    // Metrics comparison chart
    const metricsCtx = document.getElementById('metricsChart').getContext('2d');
    new Chart(metricsCtx, {
        type: 'bar',
        data: {
            labels: ['Word Count', 'Lexical Diversity (%)'],
            datasets: [
                {
                    label: play1.title,
                    data: [play1.word_count, play1.lexical_diversity * 100],
                    backgroundColor: 'rgba(102, 126, 234, 0.7)',
                    borderColor: 'rgba(102, 126, 234, 1)',
                    borderWidth: 2
                },
                {
                    label: play2.title,
                    data: [play2.word_count, play2.lexical_diversity * 100],
                    backgroundColor: 'rgba(118, 75, 162, 0.7)',
                    borderColor: 'rgba(118, 75, 162, 1)',
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Sentiment comparison chart
    const sentimentCtx = document.getElementById('sentimentChart').getContext('2d');
    new Chart(sentimentCtx, {
        type: 'radar',
        data: {
            labels: ['Positive', 'Negative', 'Neutral'],
            datasets: [
                {
                    label: play1.title,
                    data: [play1.sentiment.positive, play1.sentiment.negative, play1.sentiment.neutral],
                    backgroundColor: 'rgba(102, 126, 234, 0.3)',
                    borderColor: 'rgba(102, 126, 234, 1)',
                    borderWidth: 2
                },
                {
                    label: play2.title,
                    data: [play2.sentiment.positive, play2.sentiment.negative, play2.sentiment.neutral],
                    backgroundColor: 'rgba(118, 75, 162, 0.3)',
                    borderColor: 'rgba(118, 75, 162, 1)',
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                r: {
                    beginAtZero: true,
                    max: 1
                }
            }
        }
    });
}

// Helper functions
function getSentimentClass(compound) {
    if (compound > 0.05) return 'positive';
    if (compound < -0.05) return 'negative';
    return 'neutral';
}

function getSentimentLabel(compound) {
    if (compound > 0.05) return 'Positive';
    if (compound < -0.05) return 'Negative';
    return 'Neutral';
}

function scrollToWordCloud(index) {
    const element = document.getElementById(`wordcloud-${index}`);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', loadPlaysData);
