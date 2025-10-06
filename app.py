from flask import Flask, render_template, request, redirect, session, flash, url_for, jsonify
from flask_pymongo import PyMongo
from werkzeug.security import generate_password_hash, check_password_hash
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
import re
import requests

app = Flask(__name__)
app.secret_key = "your_secret_key_change_this_in_production"

# MongoDB Configuration
app.config["MONGO_URI"] = "mongodb://localhost:27017/renewable_dashboard"
app.config["MONGO_CONNECT_TIMEOUT_MS"] = 5000

# Initialize PyMongo
try:
    mongo = PyMongo(app)
    mongo.db.command('ping')
    print("✓ MongoDB connection successful!")
except (ConnectionFailure, ServerSelectionTimeoutError) as e:
    print(f"✗ MongoDB connection failed: {e}")
    mongo = None

# Regex patterns
EMAIL_REGEX = re.compile(r"^[a-zA-Z0-9._%+-]+@gmail\.com$")
PASSWORD_REGEX = re.compile(r"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$")

# WeatherAPI key
API_KEY = "b33ca55779ff4a029f5141811250510"

# Mumbai areas list
MUMBAI_AREAS = [
    "Andheri", "Bandra", "Borivali", "Churchgate", "Dadar", "Goregaon", "Juhu",
    "Kurla", "Malad", "Mulund", "Powai", "Santacruz", "Thane", "Virar", "Vasai",
    "Nalasopara", "Mira Road", "Bhayandar", "Kandivali", "Chembur", "Ghatkopar",
    "Vikhroli", "Bhandup", "Kanjurmarg", "Jogeshwari", "Vile Parle", "Khar"
]

# Database connection check
def check_db_connection():
    if mongo is None:
        flash("Database connection is not available.", "danger")
        return False
    try:
        mongo.db.command('ping')
        return True
    except Exception as e:
        print(f"Database error: {e}")
        flash("Database connection error.", "danger")
        return False

# Routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        if not check_db_connection():
            return render_template('register.html')
        
        username = request.form.get('username')
        email = request.form.get('email')
        password = request.form.get('password')
        confirm_password = request.form.get('confirm_password')
        location = request.form.get('location')

        if not username or len(username) < 3:
            flash("Username must be at least 3 characters", "danger")
            return render_template('register.html')

        if not EMAIL_REGEX.match(email):
            flash("Invalid Gmail address", "danger")
            return render_template('register.html')

        if not PASSWORD_REGEX.match(password):
            flash("Password must be at least 8 characters with uppercase, lowercase, number, and special character", "danger")
            return render_template('register.html')

        if password != confirm_password:
            flash("Passwords do not match", "danger")
            return render_template('register.html')

        try:
            if mongo.db.users.find_one({'email': email}):
                flash("User already exists!", "danger")
                return render_template('register.html')

            hashed_pw = generate_password_hash(password, method='pbkdf2:sha256')
            mongo.db.users.insert_one({
                'username': username,
                'email': email,
                'password': hashed_pw,
                'location': location
            })

            flash("Registration successful!", "success")
            return redirect(url_for('login'))
        except Exception as e:
            print(f"Registration error: {e}")
            flash("An error occurred during registration", "danger")
            return render_template('register.html')

    return render_template('register.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        if not check_db_connection():
            return render_template('login.html')
        
        email = request.form.get('email')
        password = request.form.get('password')

        if not email or not password:
            flash("Email and password are required", "danger")
            return render_template('login.html')

        try:
            user = mongo.db.users.find_one({'email': email})
            if user and check_password_hash(user['password'], password):
                session['user'] = user['username']
                session['email'] = user['email']
                session['location'] = user.get('location', 'Mumbai')
                flash(f"Welcome back, {user['username']}!", "success")
                return redirect(url_for('dashboard'))
            else:
                flash("Invalid email or password", "danger")
                return render_template('login.html')
        except Exception as e:
            print(f"Login error: {e}")
            flash("An error occurred during login", "danger")
            return render_template('login.html')
    
    return render_template('login.html')

@app.route('/dashboard')
def dashboard():
    if 'user' not in session:
        flash("Please login to access dashboard", "warning")
        return redirect(url_for('login'))
    
    if not check_db_connection():
        return redirect(url_for('index'))
    
    try:
        user_data = mongo.db.users.find_one({'username': session['user']})
        if user_data:
            return render_template('dashboard.html', 
                                 name=user_data['username'], 
                                 location=user_data.get('location', 'Mumbai'),
                                 mumbai_areas=MUMBAI_AREAS)
        else:
            session.clear()
            flash("User not found", "danger")
            return redirect(url_for('login'))
    except Exception as e:
        print(f"Dashboard error: {e}")
        flash("An error occurred", "danger")
        return redirect(url_for('index'))

@app.route('/get_weather', methods=['GET'])
def get_weather():
    location = request.args.get('location', 'Mumbai')
    
    try:
        query = f"{location},Mumbai,India"
        url = f"http://api.weatherapi.com/v1/current.json?key={API_KEY}&q={query}&aqi=yes"
        response = requests.get(url, timeout=5)
        
        if response.status_code == 200:
            return jsonify(response.json())
        else:
            return jsonify({'error': 'Failed to fetch weather data'}), 400
    except Exception as e:
        print(f"Weather API error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/weather_by_coords', methods=['POST'])
def weather_by_coords():
    data = request.json
    lat = data.get('lat')
    lon = data.get('lon')
    
    try:
        url = f"http://api.weatherapi.com/v1/current.json?key={API_KEY}&q={lat},{lon}&aqi=yes"
        response = requests.get(url, timeout=5)
        return jsonify(response.json())
    except Exception as e:
        print(f"Weather coords error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/logout')
def logout():
    username = session.get('user', 'User')
    session.clear()
    flash(f"Goodbye, {username}!", "info")
    return redirect(url_for('index'))

@app.errorhandler(404)
def page_not_found(e):
    return render_template('404.html'), 404

@app.errorhandler(500)
def internal_error(e):
    return render_template('500.html'), 500

if __name__ == '__main__':
    if mongo is None:
        print("\n" + "="*60)
        print("WARNING: Could not connect to MongoDB!")
        print("="*60 + "\n")
    
    app.run(debug=True, host='0.0.0.0', port=5000, use_reloader=False)