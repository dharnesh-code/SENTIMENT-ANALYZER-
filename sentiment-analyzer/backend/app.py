from flask import Flask, request, jsonify
from flask_cors import CORS
from scraper import scrape_reviews
from sentiment_analyzer import analyze_sentiment
from collections import Counter
import os
from dotenv import load_dotenv
from pymongo import MongoClient
import datetime

load_dotenv()

app = Flask(__name__)
# Enable CORS for all routes (important for React frontend)
CORS(app)

# MongoDB Setup
MONGO_URI = os.getenv("MONGO_URI")
db_collection = None

if MONGO_URI:
    try:
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        db = client['sentiment_analytics']
        db_collection = db['results']
        # Ping the server to verify connection
        client.admin.command('ping')
        print("Successfully connected to MongoDB.")
    except Exception as e:
        print(f"Failed to connect to MongoDB: {e}")
        db_collection = None
else:
    print("MONGO_URI not found in environment. Database storage is disabled. Set it in .env file.")

@app.route('/api/search', methods=['GET'])
def search_product():
    product_url = request.args.get('url', '')
    if not product_url:
        return jsonify({"error": "No URL provided"}), 400

    # Scrape reviews
    product_name, reviews_data = scrape_reviews(product_url)
    
    analyzed_reviews = []
    sentiment_counts = { 'positive': 0, 'negative': 0, 'neutral': 0 }
    all_words = []

    for review in reviews_data:
        # Analyze sentiment
        sentiment = analyze_sentiment(review['text'], review.get('rating'))
        review['sentiment'] = sentiment['label']
        review['score'] = sentiment['score']
        
        # Count sentiment frequencies
        sentiment_counts[sentiment['label']] += 1
        
        # Simple word extraction for word frequency (ignoring basic stop words)
        words = [w.lower() for w in review['text'].replace('.', '').replace('!', '').split()]
        stop_words = set(['is', 'this', 'a', 'the', 'for', 'to', 'and', 'my', 'i', 'it', 'of'])
        filtered_words = [w for w in words if w not in stop_words and len(w) > 3]
        all_words.extend(filtered_words)
        
        analyzed_reviews.append(review)

    # Word Frequency calculation
    word_freq = Counter(all_words).most_common(10)

    # Compile result data
    result = {
        "product": product_name,
        "product_url": product_url,
        "total_reviews": len(analyzed_reviews),
        "sentiment_distribution": sentiment_counts,
        "word_frequency": [{"word": k, "count": v} for k, v in word_freq],
        "reviews": analyzed_reviews,
        "timestamp": datetime.datetime.utcnow().isoformat()
    }

    # Save to MongoDB if configured
    if db_collection is not None:
        try:
            # We copy because MongoDB assigns '_id' to the dict during insert
            db_collection.insert_one(result.copy())
            print(f"Saved analysis for {product_url} to MongoDB")
        except Exception as e:
            print(f"Error saving to MongoDB: {e}")

    # Remove MongoDB '_id' if it gets attached before returning JSON
    if '_id' in result:
        del result['_id']

    return jsonify(result), 200

if __name__ == '__main__':
    # Start flask server
    app.run(debug=True, port=5000)
