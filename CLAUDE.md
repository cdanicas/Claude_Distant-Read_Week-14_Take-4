# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

This repository contains a curated collection of **dramatic texts** from Project Gutenberg for distant reading analysis. All texts are theatrical plays in the public domain.

## File Structure

**Text Files**: `pg<ID>.txt` format where `<ID>` is the Project Gutenberg eBook identifier
- 13 dramatic works total, ranging from ~1,000 to ~9,700 lines
- Authors include: Anton Chekhov, Bernard Shaw, J.M. Synge, Susan Glaspell, Richard Harding Davis, and others

## Project Gutenberg Text Format

Each text file follows the standard Project Gutenberg structure:

1. **Header** (first ~20-50 lines): License information, title, author, release date, language, credits
2. **START marker**: `*** START OF THE PROJECT GUTENBERG EBOOK [TITLE] ***`
3. **Body**: The actual dramatic text (dialogue, stage directions, character lists)
4. **END marker**: `*** END OF THE PROJECT GUTENBERG EBOOK [TITLE] ***`
5. **Footer**: Project Gutenberg license and technical information

## Working with These Texts

**Metadata Extraction**: Title, author, and translator information appears in the header between lines 10-20, formatted as:
```
Title: [Title]
Author: [Author Name]
Translator: [Translator Name] (if applicable)
```

**Content Analysis**: The actual dramatic text begins after the START marker. When performing textual analysis:
- Strip or skip the header/footer boilerplate for accurate word counts and linguistic analysis
- Be aware that stage directions are typically in italics (marked differently across texts)
- Character names usually appear in all caps before dialogue

**File Selection**:
- Smallest texts: `pg1753.txt` (1,004 lines), `pg994.txt` (1,150 lines)
- Largest texts: `pg7986.txt` (9,728 lines), `pg10623.txt` (8,560 lines)
- Use line counts (`wc -l pg*.txt`) to gauge text length before processing

## Analysis Context

This is a "distant reading" corpus - designed for computational literary analysis rather than close reading. Typical analysis approaches might include:
- Comparative analysis across authors or time periods
- Linguistic pattern detection in dramatic dialogue
- Character network analysis
- Stage direction vs. dialogue ratios
- Vocabulary and stylistic comparisons

## Analysis Tools

This repository includes Python and JavaScript tools for distant reading analysis:

### Setup and Installation

**Install Python dependencies:**
```bash
pip3 install -r requirements.txt
```

This installs NLTK for text processing and sentiment analysis.

### Running the Analysis

**Generate analysis data:**
```bash
python3 analyze_plays.py
```

This script:
- Extracts metadata (title, author, translator) from all Project Gutenberg texts
- Performs VADER sentiment analysis
- Calculates lexical diversity (unique words / total words)
- Extracts top 50 words (excluding NLTK English stop words)
- Outputs results to `plays_analysis.json`

**View visualizations:**

Due to browser CORS restrictions, you must use a local web server:

```bash
# Option 1: Use the provided script
./serve.sh

# Option 2: Use Python directly
python3 -m http.server 8000
```

Then open your browser to `http://localhost:8000` and click on `index.html`.

The interface provides:
- **Overview**: Grid view of all plays with key metrics
- **Word Clouds**: Visual representation of top 50 words per play (sentiment-colored)
- **Comparison**: Side-by-side comparison of two plays with word clouds and Chart.js visualizations

### Project Structure

```
analyze_plays.py          # Python script for text analysis (VADER, lexical diversity)
plays_analysis.json       # Generated JSON data with all analysis results
index.html                # Main HTML interface for visualizations
visualization.js          # JavaScript for rendering word clouds and charts
requirements.txt          # Python dependencies
pg*.txt                   # Project Gutenberg dramatic texts (13 plays)
```

### Analysis Pipeline

1. **Text Extraction**: Content between START/END markers (including prefaces)
2. **Sentiment Analysis**: VADER (Valence Aware Dictionary and sEntiment Reasoner)
3. **Lexical Analysis**: Word count, unique vocabulary, diversity ratio
4. **Word Frequency**: Top 50 words with stop words removed
5. **Visualization**: Interactive word clouds and comparative charts
