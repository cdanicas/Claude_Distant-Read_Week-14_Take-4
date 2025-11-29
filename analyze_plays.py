#!/usr/bin/env python3
"""
Distant Reading Analysis for Dramatic Texts
Analyzes Project Gutenberg plays with VADER sentiment and lexical diversity
"""

import re
import json
from pathlib import Path
from collections import Counter
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize, sent_tokenize
from nltk.sentiment.vader import SentimentIntensityAnalyzer

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

try:
    nltk.data.find('sentiment/vader_lexicon')
except LookupError:
    nltk.download('vader_lexicon')


class PlayAnalyzer:
    def __init__(self):
        self.stop_words = set(stopwords.words('english'))
        self.sia = SentimentIntensityAnalyzer()

    def extract_metadata(self, text):
        """Extract title and author from Project Gutenberg header"""
        metadata = {'title': 'Unknown', 'author': 'Unknown', 'translator': None}

        lines = text.split('\n')[:50]  # Check first 50 lines
        for line in lines:
            if line.startswith('Title:'):
                metadata['title'] = line.replace('Title:', '').strip()
            elif line.startswith('Author:'):
                metadata['author'] = line.replace('Author:', '').strip()
            elif line.startswith('Translator:'):
                metadata['translator'] = line.replace('Translator:', '').strip()

        return metadata

    def extract_play_content(self, text):
        """Extract the play content between START and END markers, including prefaces"""
        start_pattern = r'\*\*\* START OF THE PROJECT GUTENBERG EBOOK.*?\*\*\*'
        end_pattern = r'\*\*\* END OF THE PROJECT GUTENBERG EBOOK.*?\*\*\*'

        start_match = re.search(start_pattern, text, re.IGNORECASE)
        end_match = re.search(end_pattern, text, re.IGNORECASE)

        if start_match and end_match:
            return text[start_match.end():end_match.start()].strip()
        return text

    def calculate_lexical_diversity(self, text):
        """Calculate lexical diversity (unique words / total words)"""
        words = word_tokenize(text.lower())
        words = [w for w in words if w.isalpha()]

        if len(words) == 0:
            return 0.0

        unique_words = len(set(words))
        total_words = len(words)
        return unique_words / total_words

    def get_word_frequencies(self, text, top_n=50):
        """Get top N word frequencies excluding stop words"""
        words = word_tokenize(text.lower())
        words = [w for w in words if w.isalpha() and w not in self.stop_words and len(w) > 2]

        word_freq = Counter(words)
        return dict(word_freq.most_common(top_n))

    def analyze_sentiment(self, text):
        """Analyze sentiment using VADER"""
        sentences = sent_tokenize(text)

        if not sentences:
            return {'compound': 0.0, 'positive': 0.0, 'negative': 0.0, 'neutral': 0.0}

        # Analyze each sentence and average the scores
        compound_scores = []
        pos_scores = []
        neg_scores = []
        neu_scores = []

        for sentence in sentences:
            scores = self.sia.polarity_scores(sentence)
            compound_scores.append(scores['compound'])
            pos_scores.append(scores['pos'])
            neg_scores.append(scores['neg'])
            neu_scores.append(scores['neu'])

        return {
            'compound': sum(compound_scores) / len(compound_scores),
            'positive': sum(pos_scores) / len(pos_scores),
            'negative': sum(neg_scores) / len(neg_scores),
            'neutral': sum(neu_scores) / len(neu_scores)
        }

    def analyze_play(self, filepath):
        """Analyze a single play file"""
        with open(filepath, 'r', encoding='utf-8') as f:
            full_text = f.read()

        metadata = self.extract_metadata(full_text)
        play_content = self.extract_play_content(full_text)

        # Calculate metrics
        lexical_diversity = self.calculate_lexical_diversity(play_content)
        word_frequencies = self.get_word_frequencies(play_content, top_n=50)
        sentiment = self.analyze_sentiment(play_content)

        # Word count
        words = word_tokenize(play_content.lower())
        words = [w for w in words if w.isalpha()]
        word_count = len(words)

        return {
            'filename': filepath.name,
            'title': metadata['title'],
            'author': metadata['author'],
            'translator': metadata['translator'],
            'word_count': word_count,
            'lexical_diversity': round(lexical_diversity, 4),
            'sentiment': {
                'compound': round(sentiment['compound'], 4),
                'positive': round(sentiment['positive'], 4),
                'negative': round(sentiment['negative'], 4),
                'neutral': round(sentiment['neutral'], 4)
            },
            'top_words': word_frequencies
        }


def main():
    """Analyze all plays and generate JSON output"""
    analyzer = PlayAnalyzer()

    # Find all Project Gutenberg text files
    text_files = sorted(Path('.').glob('pg*.txt'))

    if not text_files:
        print("No Project Gutenberg text files found!")
        return

    results = []

    for filepath in text_files:
        print(f"Analyzing {filepath.name}...")
        try:
            analysis = analyzer.analyze_play(filepath)
            results.append(analysis)
            print(f"  ✓ {analysis['title']} by {analysis['author']}")
        except Exception as e:
            print(f"  ✗ Error: {e}")

    # Save results to JSON
    output_file = 'plays_analysis.json'
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    print(f"\n✓ Analysis complete! Results saved to {output_file}")
    print(f"  Analyzed {len(results)} plays")


if __name__ == '__main__':
    main()
