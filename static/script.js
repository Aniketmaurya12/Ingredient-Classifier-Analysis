let stream = null;
let video = null;
let canvas = null;

// DOM elements
const cameraSection = document.getElementById('camera-section');
const inputSection = document.getElementById('input-section');
const resultsSection = document.getElementById('results-section');
const videoElement = document.getElementById('video');
const canvasElement = document.getElementById('canvas');
const ingredientInput = document.getElementById('ingredient-input');
const resultContent = document.getElementById('result-content');

// Upload elements
const fileInput = document.getElementById('file-input');
const uploadArea = document.getElementById('upload-area');
const uploadedImage = document.getElementById('uploaded-image');
const previewImage = document.getElementById('preview-image');

// Event listeners
document.getElementById('capture-btn').addEventListener('click', capturePhoto);
document.getElementById('close-camera').addEventListener('click', closeCamera);
document.getElementById('close-input').addEventListener('click', closeInputForm);
document.getElementById('analyze-btn').addEventListener('click', analyzeIngredients);
document.getElementById('new-analysis').addEventListener('click', resetAnalysis);

// Upload event listeners
document.getElementById('analyze-upload-btn').addEventListener('click', analyzeUploadedImage);
document.getElementById('remove-upload-btn').addEventListener('click', removeUploadedImage);
document.getElementById('close-upload').addEventListener('click', closeUpload);
fileInput.addEventListener('change', handleFileSelect);

// Drag and drop functionality
uploadArea.addEventListener('dragover', handleDragOver);
uploadArea.addEventListener('dragleave', handleDragLeave);
uploadArea.addEventListener('drop', handleDrop);

function openCamera() {
    hideAllSections();
    cameraSection.classList.remove('hidden');
    
    navigator.mediaDevices.getUserMedia({ video: true })
        .then(function(mediaStream) {
            stream = mediaStream;
            videoElement.srcObject = stream;
            videoElement.play();
        })
        .catch(function(error) {
            console.error('Error accessing camera:', error);
            alert('Unable to access camera. Please check permissions.');
        });
}

function closeCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
    hideAllSections();
}

function capturePhoto() {
    if (!videoElement.videoWidth || !videoElement.videoHeight) {
        alert('Camera not ready. Please wait a moment.');
        return;
    }
    
    canvasElement.width = videoElement.videoWidth;
    canvasElement.height = videoElement.videoHeight;
    
    const context = canvasElement.getContext('2d');
    context.drawImage(videoElement, 0, 0);
    
    // Convert canvas to blob and simulate analysis
    canvasElement.toBlob(function(blob) {
        // In a real application, you would send this blob to your Python backend
        // For now, we'll simulate the analysis
        simulatePhotoAnalysis();
    });
}

function simulatePhotoAnalysis() {
    // Simulate API call delay
    showLoading();
    
    setTimeout(() => {
        // Simulate detected ingredients from photo
        const simulatedIngredients = [
            'milk', 'eggs', 'flour', 'sugar', 'butter', 'vanilla extract'
        ];
        
        analyzeIngredientList(simulatedIngredients);
        // Don't close camera immediately - let results show first
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
    }, 2000);
}

function openInputForm() {
    hideAllSections();
    inputSection.classList.remove('hidden');
    ingredientInput.focus();
}

function closeInputForm() {
    hideAllSections();
    ingredientInput.value = '';
}

function analyzeIngredients() {
    const ingredients = ingredientInput.value.trim();
    
    if (!ingredients) {
        alert('Please enter some ingredients to analyze.');
        return;
    }
    
    // Parse ingredients (split by comma and clean up)
    const ingredientList = ingredients.split(',')
        .map(ingredient => ingredient.trim().toLowerCase())
        .filter(ingredient => ingredient.length > 0);
    
    if (ingredientList.length === 0) {
        alert('Please enter valid ingredients.');
        return;
    }
    
    analyzeIngredientList(ingredientList);
    // Don't close input form immediately - let results show first
    ingredientInput.value = '';
}

function analyzeIngredientList(ingredients) {
    console.log('Analyzing ingredients:', ingredients);
    hideAllSections();
    resultsSection.classList.remove('hidden');
    
    // Simulate API call to Python backend
    showLoading();
    
    setTimeout(() => {
        const results = classifyIngredients(ingredients);
        console.log('Classification results:', results);
        displayResults(results);
    }, 1500);
}

function classifyIngredients(ingredients) {
    // Ingredient classification database
    const classificationDB = {
        // Non-vegetarian ingredients
        'non-veg': [
            'meat', 'beef', 'pork', 'chicken', 'turkey', 'lamb', 'fish', 'salmon', 'tuna', 'shrimp', 'crab', 'lobster',
            'eggs', 'egg', 'gelatin', 'rennet', 'lard', 'bacon', 'ham', 'sausage', 'pepperoni', 'anchovies',
            'fish sauce', 'oyster sauce', 'worcestershire sauce', 'chicken broth', 'beef broth', 'fish broth'
        ],
        
        // Vegetarian but not vegan ingredients
        'veg': [
            'milk', 'cheese', 'butter', 'cream', 'yogurt', 'ghee', 'casein', 'whey', 'lactose',
            'honey', 'royal jelly', 'bee pollen'
        ],
        
        // Vegan ingredients
        'vegan': [
            'flour', 'sugar', 'salt', 'pepper', 'garlic', 'onion', 'tomato', 'potato', 'carrot', 'lettuce',
            'spinach', 'broccoli', 'rice', 'wheat', 'oats', 'corn', 'soy', 'tofu', 'almond', 'cashew',
            'walnut', 'peanut', 'coconut', 'olive oil', 'vegetable oil', 'sunflower oil', 'sesame oil',
            'vanilla', 'cinnamon', 'ginger', 'turmeric', 'paprika', 'oregano', 'basil', 'thyme',
            'lemon', 'lime', 'orange', 'apple', 'banana', 'strawberry', 'blueberry', 'avocado',
            'quinoa', 'lentils', 'beans', 'chickpeas', 'hummus', 'nutritional yeast', 'agave',
            'maple syrup', 'coconut milk', 'almond milk', 'soy milk', 'oat milk'
        ]
    };
    
    const results = [];
    
    ingredients.forEach(ingredient => {
        let classification = 'unknown';
        let confidence = 'low';
        
        // Check for exact matches first
        for (const [category, items] of Object.entries(classificationDB)) {
            if (items.includes(ingredient)) {
                classification = category;
                confidence = 'high';
                break;
            }
        }
        
        // Check for partial matches
        if (classification === 'unknown') {
            for (const [category, items] of Object.entries(classificationDB)) {
                for (const item of items) {
                    if (ingredient.includes(item) || item.includes(ingredient)) {
                        classification = category;
                        confidence = 'medium';
                        break;
                    }
                }
                if (classification !== 'unknown') break;
            }
        }
        
        results.push({
            ingredient: ingredient,
            classification: classification,
            confidence: confidence
        });
    });
    
    return results;
}

function displayResults(results) {
    console.log('Displaying results:', results);
    const vegCount = results.filter(r => r.classification === 'veg').length;
    const veganCount = results.filter(r => r.classification === 'vegan').length;
    const nonVegCount = results.filter(r => r.classification === 'non-veg').length;
    const unknownCount = results.filter(r => r.classification === 'unknown').length;
    
    let html = `
        <div class="summary">
            <h4>Analysis Summary</h4>
            <div class="summary-stats">
                <span class="stat vegan">Vegan: ${veganCount}</span>
                <span class="stat veg">Vegetarian: ${vegCount}</span>
                <span class="stat non-veg">Non-Vegetarian: ${nonVegCount}</span>
                <span class="stat unknown">Unknown: ${unknownCount}</span>
            </div>
        </div>
        <div class="detailed-results">
            <h4>Detailed Results</h4>
    `;
    
    results.forEach(result => {
        const statusClass = result.classification;
        const statusText = result.classification.charAt(0).toUpperCase() + result.classification.slice(1).replace('-', ' ');
        
        html += `
            <div class="result-item ${statusClass}">
                <span class="ingredient-name">${result.ingredient}</span>
                <span class="result-status ${statusClass}">${statusText}</span>
            </div>
        `;
    });
    
    html += '</div>';
    
    resultContent.innerHTML = html;
}

function showLoading() {
    resultContent.innerHTML = `
        <div class="loading-container">
            <div class="loading"></div>
            <p>Analyzing ingredients...</p>
        </div>
    `;
}

function hideAllSections() {
    cameraSection.classList.add('hidden');
    inputSection.classList.add('hidden');
    resultsSection.classList.add('hidden');
}

function resetAnalysis() {
    hideAllSections();
    resultContent.innerHTML = '';
}

// Tab switching functionality
function switchTab(tabName) {
    // Update tab buttons
    document.getElementById('camera-tab').classList.remove('active');
    document.getElementById('upload-tab').classList.remove('active');
    document.getElementById(tabName + '-tab').classList.add('active');
    
    // Update tab content
    document.getElementById('camera-content').classList.remove('active');
    document.getElementById('upload-content').classList.remove('active');
    document.getElementById(tabName + '-content').classList.add('active');
    
    // Stop camera if switching away from camera tab
    if (tabName !== 'camera' && stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
}

// File upload functionality
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        displayUploadedImage(file);
    }
}

function handleDragOver(event) {
    event.preventDefault();
    uploadArea.classList.add('dragover');
}

function handleDragLeave(event) {
    event.preventDefault();
    uploadArea.classList.remove('dragover');
}

function handleDrop(event) {
    event.preventDefault();
    uploadArea.classList.remove('dragover');
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
        const file = files[0];
        if (file.type.startsWith('image/')) {
            displayUploadedImage(file);
        } else {
            alert('Please upload an image file.');
        }
    }
}

function displayUploadedImage(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        previewImage.src = e.target.result;
        uploadArea.style.display = 'none';
        uploadedImage.style.display = 'block';
    };
    reader.readAsDataURL(file);
}

function removeUploadedImage() {
    uploadArea.style.display = 'block';
    uploadedImage.style.display = 'none';
    previewImage.src = '';
    fileInput.value = '';
}

function analyzeUploadedImage() {
    // Simulate image analysis for uploaded photo
    showLoading();
    
    setTimeout(() => {
        // Simulate detected ingredients from uploaded image
        const simulatedIngredients = [
            'wheat flour', 'sugar', 'vegetable oil', 'salt', 'baking powder', 'vanilla extract'
        ];
        
        analyzeIngredientList(simulatedIngredients);
        // Don't close upload immediately - let results show first
        removeUploadedImage();
    }, 2000);
}

function closeUpload() {
    removeUploadedImage();
    hideAllSections();
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('Ingredient Classifier loaded successfully');
});
