from flask import Flask, render_template, request, jsonify
import json
import re
from datetime import datetime

app = Flask(__name__)

# Ingredient classification database
INGREDIENT_DB = {
    'non-veg': [
        'meat', 'beef', 'pork', 'chicken', 'turkey', 'lamb', 'fish', 'salmon', 'tuna', 'shrimp', 'crab', 'lobster',
        'eggs', 'egg', 'gelatin', 'rennet', 'lard', 'bacon', 'ham', 'sausage', 'pepperoni', 'anchovies',
        'fish sauce', 'oyster sauce', 'worcestershire sauce', 'chicken broth', 'beef broth', 'fish broth',
        'duck', 'goose', 'veal', 'mutton', 'rabbit', 'venison', 'shellfish', 'mollusks', 'squid', 'octopus'
    ],
    
    'veg': [
        'milk', 'cheese', 'butter', 'cream', 'yogurt', 'ghee', 'casein', 'whey', 'lactose', 'curd',
        'honey', 'royal jelly', 'bee pollen', 'milk powder', 'condensed milk', 'evaporated milk',
        'mozzarella', 'cheddar', 'parmesan', 'feta', 'ricotta', 'cottage cheese', 'cream cheese'
    ],
    
    'vegan': [
        'flour', 'sugar', 'salt', 'pepper', 'garlic', 'onion', 'tomato', 'potato', 'carrot', 'lettuce',
        'spinach', 'broccoli', 'rice', 'wheat', 'oats', 'corn', 'soy', 'tofu', 'almond', 'cashew',
        'walnut', 'peanut', 'coconut', 'olive oil', 'vegetable oil', 'sunflower oil', 'sesame oil',
        'vanilla', 'cinnamon', 'ginger', 'turmeric', 'paprika', 'oregano', 'basil', 'thyme',
        'lemon', 'lime', 'orange', 'apple', 'banana', 'strawberry', 'blueberry', 'avocado',
        'quinoa', 'lentils', 'beans', 'chickpeas', 'hummus', 'nutritional yeast', 'agave',
        'maple syrup', 'coconut milk', 'almond milk', 'soy milk', 'oat milk', 'rice milk',
        'hemp milk', 'cashew milk', 'peanut butter', 'almond butter', 'tahini', 'sesame seeds',
        'chia seeds', 'flax seeds', 'sunflower seeds', 'pumpkin seeds', 'dates', 'raisins',
        'cranberries', 'figs', 'prunes', 'mushrooms', 'bell peppers', 'cucumber', 'zucchini',
        'eggplant', 'sweet potato', 'beetroot', 'radish', 'cabbage', 'cauliflower', 'asparagus',
        'artichoke', 'leek', 'scallions', 'cilantro', 'parsley', 'mint', 'rosemary', 'sage',
        'bay leaves', 'cardamom', 'cloves', 'nutmeg', 'allspice', 'cumin', 'coriander',
        'mustard seeds', 'fennel seeds', 'caraway seeds', 'poppy seeds', 'vinegar', 'balsamic',
        'apple cider vinegar', 'rice vinegar', 'soy sauce', 'tamari', 'miso', 'tempeh',
        'seitan', 'textured vegetable protein', 'tvp', 'agar', 'arrowroot', 'cornstarch',
        'baking powder', 'baking soda', 'cocoa powder', 'dark chocolate', 'cacao', 'carob'
    ]
}

def classify_ingredient(ingredient):
    """
    Classify a single ingredient as veg, vegan, non-veg, or unknown
    """
    ingredient = ingredient.lower().strip()
    
    # Check for exact matches first
    for category, items in INGREDIENT_DB.items():
        if ingredient in items:
            return category, 'high'
    
    # Check for partial matches
    for category, items in INGREDIENT_DB.items():
        for item in items:
            if ingredient in item or item in ingredient:
                return category, 'medium'
    
    # Check for compound ingredients (e.g., "chicken broth", "milk powder")
    for category, items in INGREDIENT_DB.items():
        for item in items:
            if len(item.split()) > 1 and item in ingredient:
                return category, 'medium'
    
    return 'unknown', 'low'

def analyze_ingredients(ingredients_text):
    """
    Analyze a list of ingredients and return classification results
    """
    # Parse ingredients (split by comma, semicolon, or newline)
    ingredients = re.split(r'[,;\n]', ingredients_text)
    
    results = []
    for ingredient in ingredients:
        ingredient = ingredient.strip()
        if ingredient:
            classification, confidence = classify_ingredient(ingredient)
            results.append({
                'ingredient': ingredient,
                'classification': classification,
                'confidence': confidence
            })
    
    return results

def get_summary_stats(results):
    """
    Get summary statistics from classification results
    """
    stats = {
        'veg': 0,
        'vegan': 0,
        'non-veg': 0,
        'unknown': 0,
        'total': len(results)
    }
    
    for result in results:
        classification = result['classification']
        if classification in stats:
            stats[classification] += 1
    
    return stats

@app.route('/')
def index():
    """Serve the main page"""
    return render_template('index.html')

@app.route('/api/analyze', methods=['POST'])
def analyze():
    """
    API endpoint to analyze ingredients
    """
    try:
        data = request.get_json()
        
        if not data or 'ingredients' not in data:
            return jsonify({'error': 'No ingredients provided'}), 400
        
        ingredients_text = data['ingredients']
        
        if not ingredients_text.strip():
            return jsonify({'error': 'Empty ingredients list'}), 400
        
        # Analyze ingredients
        results = analyze_ingredients(ingredients_text)
        stats = get_summary_stats(results)
        
        # Determine overall classification
        if stats['non-veg'] > 0:
            overall = 'non-veg'
        elif stats['veg'] > 0:
            overall = 'veg'
        elif stats['vegan'] > 0:
            overall = 'vegan'
        else:
            overall = 'unknown'
        
        response = {
            'success': True,
            'results': results,
            'stats': stats,
            'overall_classification': overall,
            'timestamp': datetime.now().isoformat()
        }
        
        return jsonify(response)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ingredients', methods=['GET'])
def get_ingredients():
    """
    API endpoint to get all known ingredients
    """
    return jsonify({
        'success': True,
        'ingredients': INGREDIENT_DB
    })

@app.route('/api/classify', methods=['POST'])
def classify():
    """
    API endpoint to classify a single ingredient
    """
    try:
        data = request.get_json()
        
        if not data or 'ingredient' not in data:
            return jsonify({'error': 'No ingredient provided'}), 400
        
        ingredient = data['ingredient']
        classification, confidence = classify_ingredient(ingredient)
        
        return jsonify({
            'success': True,
            'ingredient': ingredient,
            'classification': classification,
            'confidence': confidence
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("Starting Ingredient Classifier Server...")
    print("Access the application at: http://127.0.0.1:8080")
    print("Note: Camera access requires HTTPS - we'll set that up after testing basic connectivity")
    print("Alternative URLs:")
    print("  - http://localhost:8080")
    print("  - http://192.168.1.6:8080")
    app.run(debug=True, host='127.0.0.1', port=8080)
