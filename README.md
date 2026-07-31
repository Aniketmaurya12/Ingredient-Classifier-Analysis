# Ingredient Classifier

A web application that helps users determine whether food ingredients are vegetarian, vegan, or non-vegetarian. Users can either take photos of ingredient labels or manually enter ingredient names to get instant classification results.

## Features

- 📸 **Photo Analysis**: Capture ingredient labels with camera
- ⌨️ **Manual Input**: Type ingredient names for quick analysis
- 🎯 **Accurate Classification**: Reliable veg/vegan/non-veg detection
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 🚀 **Fast Results**: Instant analysis with confidence levels

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript
- **Backend**: Python Flask
- **Camera**: WebRTC API
- **Styling**: Modern CSS with gradients and animations

## Installation

1. Clone or download the project files
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the application:
   ```bash
   python app.py
   ```
4. Open your browser and navigate to `http://localhost:5000`

## Usage

### Method 1: Photo Analysis
1. Click "Take Photo" button
2. Allow camera permissions
3. Point camera at ingredient label
4. Click capture button
5. View analysis results

### Method 2: Manual Input
1. Click "Enter Ingredients" button
2. Type ingredient names separated by commas
3. Click "Analyze Ingredients"
4. View detailed classification results

## API Endpoints

- `GET /` - Main application page
- `POST /api/analyze` - Analyze list of ingredients
- `POST /api/classify` - Classify single ingredient
- `GET /api/ingredients` - Get all known ingredients

## Classification Categories

- **Vegan**: Plant-based ingredients with no animal products
- **Vegetarian**: Contains dairy or honey but no meat/fish
- **Non-Vegetarian**: Contains meat, fish, eggs, or other animal products
- **Unknown**: Ingredients not found in database

## Database

The application includes a comprehensive database of ingredients classified by category:
- 50+ non-vegetarian ingredients
- 20+ vegetarian ingredients  
- 100+ vegan ingredients

## Browser Compatibility

- Chrome/Chromium (recommended)
- Firefox
- Safari
- Edge

## Camera Requirements

- HTTPS connection (for camera access)
- Modern browser with WebRTC support
- Camera permissions granted

## Contributing

To add new ingredients to the database, edit the `INGREDIENT_DB` dictionary in `app.py`.

## License

This project is open source and available under the MIT License.
