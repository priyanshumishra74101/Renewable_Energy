// dashboard.js - Complete Working Code with IP Geolocation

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
        document.querySelectorAll('.nav-item').forEach(nav => {
            nav.classList.remove('active');
        });
        this.classList.add('active');

        document.querySelectorAll('.tab-section').forEach(section => {
            section.classList.remove('active');
        });

        const tabName = this.getAttribute('data-tab');
        const selectedSection = document.getElementById(tabName);
        if (selectedSection) {
            selectedSection.classList.add('active');
        }

        if (tabName === 'dashboard') {
            initPowerChart();
        }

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

// Display Weather Data
function displayWeather(data) {
    console.log('[WEATHER] Displaying data:', data);

    const weatherDisplay = document.getElementById('weather-display');
    const weatherError = document.getElementById('weather-error');

    if (!weatherDisplay || !weatherError) {
        console.error('[WEATHER] Display elements not found');
        return;
    }

    weatherError.style.display = 'none';
    weatherDisplay.style.display = 'block';

    const locationEl = document.getElementById('weather-location-name');
    if (locationEl) {
        locationEl.textContent = data.location || 'Unknown Location';
    }

    const timeEl = document.getElementById('weather-time');
    if (timeEl) {
        const now = new Date();
        timeEl.textContent = now.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    const tempEl = document.getElementById('weather-temp');
    if (tempEl) {
        tempEl.textContent = `${data.temperature}°C`;
    }

    const conditionEl = document.getElementById('weather-condition');
    if (conditionEl) {
        conditionEl.textContent = data.description || 'N/A';
    }

    const iconEl = document.getElementById('weather-icon');
    if (iconEl && data.icon_url) {
        iconEl.src = data.icon_url;
        iconEl.alt = data.condition || 'Weather';
    }

    const humidityEl = document.getElementById('weather-humidity');
    if (humidityEl) {
        humidityEl.textContent = `${data.humidity}%`;
    }

    const windEl = document.getElementById('weather-wind');
    if (windEl) {
        windEl.textContent = `${data.wind_speed} km/h`;
    }

    const visibilityEl = document.getElementById('weather-visibility');
    if (visibilityEl) {
        visibilityEl.textContent = `${data.visibility} km`;
    }

    const pressureEl = document.getElementById('weather-pressure');
    if (pressureEl) {
        pressureEl.textContent = `${data.pressure} hPa`;
    }

    showNotification(`Weather updated for ${data.location}`, 'success');
}

// Show Weather Error
function showWeatherError(message) {
    console.error('[WEATHER] Error:', message);

    const weatherDisplay = document.getElementById('weather-display');
    const weatherError = document.getElementById('weather-error');

    if (weatherDisplay) weatherDisplay.style.display = 'none';
    if (weatherError) {
        weatherError.style.display = 'block';
        const errorTextEl = document.getElementById('weather-error-text');
        if (errorTextEl) {
            errorTextEl.textContent = message;
        }
    }

    showNotification(message, 'error');
}

// Get Current Location Weather using IP Geolocation
function getCurrentLocationWeather() {
    console.log('[WEATHER] Starting location detection...');

    const weatherDisplay = document.getElementById('weather-display');
    if (weatherDisplay) {
        weatherDisplay.style.display = 'block';
    }

    const locationNameEl = document.getElementById('weather-location-name');
    if (locationNameEl) {
        locationNameEl.textContent = 'Detecting your location...';
    }

    showNotification('Getting your location...', 'info');

    console.log('[WEATHER] Fetching IP location from ip-api.com...');

    // Using ip-api.com - more reliable and unlimited for non-commercial use
    fetch('http://ip-api.com/json/')
        .then(response => {
            console.log('[WEATHER] IP API response status:', response.status);
            if (!response.ok) {
                throw new Error(`IP API failed with status ${response.status}`);
            }
            return response.json();
        })
        .then(ipData => {
            console.log('[WEATHER] IP Location data received:', ipData);

            // Check if request was successful
            if (ipData.status === 'fail') {
                throw new Error(ipData.message || 'Failed to get location from IP');
            }

            const lat = ipData.lat;
            const lon = ipData.lon;
            const city = ipData.city || 'Unknown';
            const region = ipData.regionName || '';
            const country = ipData.country || '';

            if (!lat || !lon) {
                throw new Error('Could not determine coordinates from IP');
            }

            console.log(`[WEATHER] Detected location: ${city}, ${region}, ${country}`);
            console.log(`[WEATHER] Coordinates: Lat=${lat}, Lon=${lon}`);

            if (locationNameEl) {
                locationNameEl.textContent = `${city}, ${region}`;
            }

            console.log('[WEATHER] Fetching weather data from Flask API...');

            return fetch('/api/weather/current', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    lat: lat,
                    lon: lon
                })
            });
        })
        .then(response => {
            console.log('[WEATHER] Flask API response status:', response.status);
            if (!response.ok) {
                return response.json().then(err => {
                    throw new Error(err.error || 'Failed to fetch weather');
                });
            }
            return response.json();
        })
        .then(weatherData => {
            console.log('[WEATHER] Weather data received:', weatherData);
            displayWeather(weatherData);
        })
        .catch(error => {
            console.error('[WEATHER] Error occurred:', error);
            showWeatherError(error.message || 'Failed to get weather. Please try again.');
        });
}

// Settings functions
function saveSettings() {
    const electricityRate = document.getElementById('electricity-rate')?.value;
    const refreshInterval = document.getElementById('refresh-interval')?.value;

    const settings = {
        electricityRate,
        refreshInterval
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
    console.log('[INIT] Dashboard loaded');

    initPowerChart();
    setInterval(updateRealtimeData, 2000);

    setTimeout(() => {
        showNotification('Welcome to IoT Power Monitor Dashboard!');
    }, 500);
});

// Export functions for global access
window.saveSettings = saveSettings;
window.closeNotification = closeNotification;
window.getCurrentLocationWeather = getCurrentLocationWeather;

console.log('[INIT] Dashboard.js loaded successfully');