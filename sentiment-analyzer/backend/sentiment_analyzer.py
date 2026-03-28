from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

analyzer = SentimentIntensityAnalyzer()

def analyze_sentiment(text, rating=None):
    """
    Analyzes the sentiment of a given text using VADER.
    If rating is provided, uses it to refine the sentiment classification to ensure consistency.
    """
    scores = analyzer.polarity_scores(text)
    compound = scores['compound']
    
    if rating is not None:
        if rating <= 2:
            sentiment = 'negative'
            # Adjust score so it clearly reflects the negative rating in graphs
            if compound > -0.05:
                compound = -0.5
        elif rating == 3:
            sentiment = 'neutral'
            # Pull strong scores towards neutral to match the 3-star rating
            if compound > 0.2:
                compound = 0.1
            elif compound < -0.2:
                compound = -0.1
        else: # rating 4 or 5
            sentiment = 'positive'
            # Adjust score so it clearly reflects the positive rating in graphs
            if compound < 0.05:
                compound = 0.5
    else:
        # Default VADER NLP logic if no rating is available
        if compound >= 0.05:
            sentiment = 'positive'
        elif compound <= -0.05:
            sentiment = 'negative'
        else:
            sentiment = 'neutral'
            
    return {
        'score': compound,
        'label': sentiment
    }

