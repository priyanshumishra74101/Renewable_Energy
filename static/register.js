// dashboard.js - Complete with Real-Time Weather for Current Location

// Global variables
let powerChart = null;
let weatherUpdateInterval = null;

// Cursor effect
document.addEventListener("mousemove", function (e) {
    const cursor = document.querySelector("#cursor");
    const cursorBlur = document.querySelector("#cursor-blur");

    if (cursor) {
        cursor.style.left = e.x + "px";
        cursor.style.top = e.y + "px";
    }

    if (cursorBlur) {
        cursorBlur.style.left = (e.x - 200) + "px";
        cursorBlur.style.top = (e.y - 200) + "px";
    }
});

// Navigation Tab Switching
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function () {
        // Remove active class from all nav items
        document.querySelectorAll('.nav-item').forEach(nav => {
            nav.classList.remove('active');
        });

        // Add active class to clicked item
        this.classList.add('active');

        // Hide all sections
        document.querySelectorAll('.tab-section').forEach(section => {
            section.classList.remove('active');
        });

        // Show selected section
        const tabName = this.getAttribute('data-tab');
        const selectedSection = document.getElementById(tabName);
        if (selectedSection) {
            selectedSection.classList.add('active');
        }

        // Initialize charts based on tab
        if (tabName === 'dashboard') {
            initPowerChart();
        }

        // Auto-load weather when settings tab is opened
        if (tabName === 'settings') {
            setTimeout(() => {
                getCurrentLocationWeather();
            }, 300);
        }
    });
});

// Initialize Power Chart
function initPowerChart() {
    const ctx = document.getElementById('powerChart');
    if (!ctx) return;

    // Destroy existing chart
    if (powerChart) {
        powerChart.destroy();
    }

    powerChart = new Chart(ctx.getContext('2d'), {
        type: 'line',
        data: {
            labels: ['16:34', '16:34', '16:34', '16:34', '16:34', '18:34', '18:34', '18:35', '18:35'],
            datasets: [{
                label: 'Power Consumption (W)',
                data: [3200, 3400, 3500, 3400, 3300, 3700, 3500, 3200, 3350],
                backgroundColor: 'rgba(0, 188, 212, 0.2)',
                borderColor: '#00bcd4',
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                pointRadius: 0,
                pointHoverRadius: 5,
                pointHoverBackgroundColor: '#00bcd4',
                pointHoverBorderColor: '#fff',
                pointHoverBorderWidth: 2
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
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: '#00bcd4',
                    borderWidth: 1,
                    padding: 10,
                    displayColors: false
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    min: 3000,
                    max: 4000,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#888',
                        font: {
                            size: 11
                        }
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#888',
                        font: {
                            size: 11
                        }
                    }
                }
            }
        }
    });
}

// Real-time data update simulation
function updateRealtimeData() {
    const voltage = (225 + Math.random() * 10).toFixed(1);
    const voltageEl = document.getElementById('voltage');
    if (voltageEl) {
        voltageEl.textContent = voltage + 'V';
    }

    const current = (12 + Math.random() * 5).toFixed(1);
    const currentEl = document.getElementById('current');
    if (currentEl) {
        currentEl.textContent = current + 'A';
    }

    const power = (voltage * current).toFixed(0);
    const powerEl = document.getElementById('power');
    if (powerEl) {
        powerEl.textContent = power + 'W';
    }
}

// Weather Functions for Current Location
function displayWeather(data) {
    const weatherDisplay = document.getElementById('weather-display');
    const weatherError = document.getElementById('weather-error');

    weatherError.style.display = 'none';
    weatherDisplay.style.display = 'block';

    document.getElementById('weather-location-name').textContent = data.location;

    const now = new Date();
    document.getElementById('weather-time').textContent = now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit'
    });

    document.getElementById('weather-temp').textContent = `${data.temperature}°C`;
    document.getElementById('weather-condition').textContent = data.description;
    document.getElementById('weather-icon').src = data.icon_url;
    document.getElementById('weather-icon').alt = data.condition;
    document.getElementById('weather-humidity').textContent = `${data.humidity}%`;
    document.getElementById('weather-wind').textContent = `${data.wind_speed} km/h`;
    document.getElementById('weather-visibility').textContent = `${data.visibility} km`;
    document.getElementById('weather-pressure').textContent = `${data.pressure} hPa`;

    showNotification(`Weather updated for ${data.location}`, 'success');
}

function showWeatherError(message) {
    const weatherDisplay = document.getElementById('weather-display');
    const weatherError = document.getElementById('weather-error');

    weatherDisplay.style.display = 'none';
    weatherError.style.display = 'block';
    document.getElementById('weather-error-text').textContent = message;

    showNotification(message, 'error');
}

function getCurrentLocationWeather() {
    if (!navigator.geolocation) {
        showWeatherError('Geolocation is not supported by your browser');
        return;
    }

    const weatherDisplay = document.getElementById('weather-display');
    weatherDisplay.style.display = 'block';
    document.getElementById('weather-location-name').textContent = 'Detecting your location...';

    showNotification('Getting your location weather...', 'info');

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            fetch('/api/weather/current', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ lat: lat, lon: lon })
            })
                .then(response => {
                    if (!response.ok) {
                        return response.json().then(err => {
                            throw new Error(err.error || 'Failed to fetch weather');
                        });
                    }
                    return response.json();
                })
                .then(data => {
                    displayWeather(data);
                })
                .catch(error => {
                    console.error('Weather fetch error:', error);
                    showWeatherError(error.message || 'Failed to fetch weather data');
                });
        },
        (error) => {
            let errorMessage = 'Unable to retrieve your location';

            switch (error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage = 'Location permission denied. Please enable location access.';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage = 'Location information is unavailable.';
                    break;
                case error.TIMEOUT:
                    errorMessage = 'Location request timed out.';
                    break;
            }

            showWeatherError(errorMessage);
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

// Settings functions
function saveSettings() {
    const electricityRate = document.getElementById('electricity-rate')?.value;
    const refreshInterval = document.getElementById('refresh-interval')?.value;
    const currency = document.getElementById('currency')?.value;

    const settings = {
        electricityRate,
        refreshInterval,
        currency
    };

    console.log('Settings saved:', settings);
    showNotification('Settings saved successfully!');
}

// Notification functions
function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    const notificationText = document.getElementById('notification-text');

    if (notification && notificationText) {
        notificationText.textContent = message;
        notification.className = 'notification show ' + type;

        setTimeout(() => {
            closeNotification();
        }, 3000);
    }
}

function closeNotification() {
    const notification = document.getElementById('notification');
    if (notification) {
        notification.classList.remove('show');
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function () {
    // Initialize power chart
    initPowerChart();

    // Start real-time power data updates
    setInterval(updateRealtimeData, 2000);

    // Show welcome notification
    setTimeout(() => {
        showNotification('Welcome to IoT Power Monitor Dashboard!');
    }, 500);
});

// Export functions for global access
window.saveSettings = saveSettings;
window.closeNotification = closeNotification;
window.getCurrentLocationWeather = getCurrentLocationWeather;