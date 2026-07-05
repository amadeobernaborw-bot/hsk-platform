# PRD - HSK Study Platform

## Product Overview

HSK Study Platform is a web application focused on Chinese language acquisition through vocabulary memorization, handwriting practice, grammar reinforcement, sentence construction, and translation exercises.

The platform is specifically designed for HSK1, HSK2 and HSK3 students.

This product is not intended to compete with Duolingo-style language platforms.

The primary objective is retention, repetition, and mastery of Chinese vocabulary and structures through adaptive study methods.

The system does not use Artificial Intelligence.

All content is manually managed through an integrated Admin Panel.

The application is completely free.

The interface language is English.

---

# Product Goals

Primary goals:

* Improve long-term vocabulary retention.
* Improve Hanzi recognition.
* Improve Hanzi writing recall.
* Improve sentence structure understanding.
* Improve grammar comprehension.
* Improve translation ability.

Secondary goals:

* Track study consistency.
* Measure learning progress.
* Adapt review frequency according to mistakes.

---

# Target Audience

Primary audience:

* HSK1 students
* HSK2 students
* HSK3 students

Secondary audience:

* Self-learners
* Chinese language hobbyists
* Students preparing for HSK exams

No age restrictions.

---

# Learning Philosophy

The platform is based on three principles:

1. Repetition
2. Recall
3. Progressive mastery

The student should actively retrieve information from memory rather than passively consuming content.

---

# Content Structure

The platform content is divided into independent modules.

## Vocabulary

Vocabulary powers:

* Flashcards
* Writing Practice

## Sentence Builder

Independent content collection.

Used only for sentence construction exercises.

## Translation Exercises

Independent content collection.

Used only for translation practice.

## Grammar Lessons

Independent content collection.

Used only for grammar learning.

Each module must have separate imports and separate administration interfaces.

---

# HSK Level System

Supported levels:

* HSK1
* HSK2
* HSK3

Users can activate:

* HSK1
* HSK2
* HSK3
* HSK1 + HSK2
* HSK2 + HSK3
* HSK1 + HSK2 + HSK3

Every learning module must respect the active filters.

---

# User Accounts

Email + password accounts via Supabase Auth. No email verification step,
no social login, no admin-style approval — creating an account is
immediate and unlocks the app right away.

On signup:

1. User submits email + password.
2. Supabase Auth creates the account and an active session immediately
   (email confirmation is disabled).
3. A corresponding `user_stats` row is created automatically (DB trigger
   on `auth.users` insert).
4. Session persists via cookies; returning users log in with the same
   email + password.

Progress must persist, keyed on the authenticated user's id.

---

# Vocabulary Data Model

Minimum structure:

```json
{
  "hanzi": "学习",
  "simplified": "学习",
  "traditional": "學習",
  "pinyin": "xuéxí",
  "translation": "study",
  "hsk_level": 1,
  "stroke_count": 16,
  "radical": "子",
  "components": ["学", "习"]
}
```

All fields except:

* hanzi
* pinyin
* translation
* hsk_level

are optional.

UI must render only existing data.

No empty placeholders.

No hidden labels.

No blank sections.

---

# Dashboard

The dashboard is the application home.

Displays:

* Current study streak
* Words learned
* Words mastered
* Exercises completed
* Active HSK levels

Quick access cards:

* Flashcards
* Writing
* Sentence Builder
* Translation
* Grammar

---

# Flashcards Module

Two study modes.

---

## Quick Mode

Purpose:

Fast review.

Card Front:

Hanzi only.

Card Back:

* Translation
* Pinyin

Actions:

Swipe Left:

Not Learned

Swipe Right:

Learned

The result updates progress immediately.

---

## Learn Mode

Purpose:

Adaptive learning.

Card Front:

Hanzi only.

After reveal:

* Translation
* Pinyin

User must select:

Unknown
Recognized
Learned

Definitions:

Unknown:
Cannot identify meaning.

Recognized:
Recognizes character but cannot fully understand.

Learned:
Understands and recalls meaning.

---

# Adaptive Learning System

Each vocabulary item stores:

* Attempts
* Correct answers
* Incorrect answers
* Mastery score

Mastery score:

0 - 100

Rules:

Unknown:
-10 mastery

Recognized:
+5 mastery

Learned:
+10 mastery

Mastery thresholds:

0-20 = New

21-50 = Learning

51-80 = Familiar

81-100 = Mastered

Words with lower mastery must appear more frequently.

Words with higher mastery must appear less frequently.

---

# Writing Module

Purpose:

Recall Hanzi from memory.

Screen Layout:

Translation

Optional definition

Drawing canvas

Show Character button

The user attempts to write before revealing the answer.

---

# Character Information

If available:

Display:

* Stroke Count
* Radical
* Components

Only show data that exists.

Do not display empty sections.

---

# Sentence Builder Module

Purpose:

Learn sentence structure.

Exercise contains:

Correct sentence

Tokenized version

System shuffles tokens.

Student reconstructs sentence.

Validation compares reconstructed result with expected sentence.

Immediate feedback required.

---

# Translation Module

Two exercise types:

English → Chinese

Chinese → English

Exercise Flow:

1. Display source sentence.
2. User writes answer.
3. Submit.
4. Validate.
5. Show correct answer.
6. Update statistics.

Validation must normalize:

* Leading spaces
* Trailing spaces
* Double spaces
* Capitalization

---

# Grammar Module

Grammar content is manually created.

Lesson structure:

Title

Explanation

Examples

Optional exercises

Lessons are filtered by HSK level.

---

# Progress System

Track:

Study Days

Current Streak

Longest Streak

Words Learned

Words Mastered

Exercises Completed

Translation Exercises Completed

Writing Exercises Completed

Sentence Exercises Completed

---

# Admin Panel

Protected by credentials.

Credentials stored in environment variables.

Admin access must be hidden from standard navigation.

---

# Admin Features

Vocabulary Management

Create

Edit

Delete

Bulk CSV Import

---

Sentence Builder Management

Create

Edit

Delete

CSV Import

---

Translation Management

Create

Edit

Delete

CSV Import

---

Grammar Management

Create

Edit

Delete

CSV Import

---

# CSV Import Requirements

Each content type must have independent CSV schema.

Validation required before insertion.

Display import errors.

Prevent partial corrupted imports.

---

# Performance Requirements

First Load:

Less than 2 seconds.

Navigation:

Instant.

Study interactions:

Less than 100ms response.

---

# Responsive Requirements

Mobile First.

Must support:

* Mobile
* Tablet
* Desktop

All study modes must be fully usable on touch devices.

---

# Out of Scope

No AI integration.

No chatbots.

No speech recognition.

No pronunciation scoring.

No multiplayer.

No social features.

No paid plans.

No notifications.

No external educational APIs.

---

# Success Criteria

A student should be able to:

* Configure active HSK levels.
* Memorize vocabulary.
* Practice Hanzi writing.
* Practice sentence structure.
* Practice translation.
* Study grammar.
* Track progress.
* Continue learning across sessions.

Without creating an account.