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
