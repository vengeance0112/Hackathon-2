# MindRisk – Student Mental Health Risk Prediction & Analytics Dashboard

> **An interpretable ML-powered dashboard for assessing and explaining student mental health risk**

MindRisk is an end-to-end **machine learning web application** that predicts a student’s mental health risk level and explains *why* using transparent, coefficient-driven analytics.

This project was built as part of a **Data Science & Analytics coursework / hackathon**, starting from exploratory modeling in a Jupyter notebook and evolving into a **fully functional interactive dashboard** with real-time prediction and visual analytics.

The system emphasizes **interpretability, explainability, and clarity**, making it suitable for academic evaluation, demonstrations, and early-stage decision-support exploration.

---

## ⭐ Table of Contents

1. [Project Overview](#-1-project-overview)  
2. [Problem Statement](#-2-problem-statement)  
3. [Solution Overview](#-3-solution-overview)  
4. [System Architecture](#-4-system-architecture)  
5. [Model Architecture](#-5-model-architecture)  
6. [Feature Engineering](#-6-feature-engineering)  
7. [End-to-End Data Flow](#-7-end-to-end-data-flow)  
8. [User Flow](#-8-user-flow)  
9. [Dashboard & Visual Analytics](#-9-dashboard--visual-analytics)  
10. [Backend API Design](#-10-backend-api-design)  
11. [Frontend Structure](#-11-frontend-structure)  
12. [Running the Project](#-12-running-the-project)  
13. [Folder Structure](#-13-folder-structure)  
14. [Future Improvements](#-14-future-improvements)  
15. [Ethical & Usage Notes](#-15-ethical--usage-notes)

---

## 🧠 1. Project Overview

**MindRisk** is a student-focused mental health risk assessment tool that combines:

- Interpretable machine learning
- Structured survey-style inputs
- Real-time prediction
- Coefficient-based explanation dashboards

The system allows users to:
- Enter lifestyle, academic, and psychological indicators
- Receive a **risk score** and **risk category** (Low / Medium / High)
- Understand **which factors increase or decrease risk**
- Explore **model behavior** through visual analytics

The project prioritizes **model transparency over black-box accuracy**, which is critical for sensitive domains like mental health.

---

## ❓ 2. Problem Statement

> How can we estimate and explain a student’s mental health risk using measurable lifestyle, academic, psychological, and support-related indicators?

Given structured inputs such as:
- Daily habits (sleep, screen time, study hours)
- Academic pressure
- Stress and emotional indicators
- Social and institutional support

the system predicts:
- A **continuous mental health risk score**
- A **categorical risk level** (Low, Medium, High)
- The **most influential contributing factors**

---

## 💡 3. Solution Overview

MindRisk implements the following pipeline:

1. **Survey-based inputs**
   - Numeric, categorical, and 1–5 psychological scales

2. **Feature encoding**
   - One-hot encoding for categorical and ordinal features

3. **Linear regression–based risk model**
   - Hand-curated coefficients derived from notebook experiments

4. **Risk normalization**
   - Sigmoid transformation of linear score

5. **Risk categorization**
   - Threshold-based mapping to Low / Medium / High

6. **Explainability layer**
   - Signed coefficients and feature contributions

7. **Web dashboard**
   - Prediction interface + analytics visualizations

---

## 🏗️ 4. System Architecture

High-level architecture:

┌──────────────────────────────────────────┐
│ Frontend (Web UI) │
│ React + Vite + Tailwind + Recharts │
│ • Home │
│ • Predict (Multi-step form) │
│ • Results View │
│ • Analytics Dashboard │
└───────────────▲──────────────────────────┘
│ HTTP (JSON)
┌───────────────┴──────────────────────────┐
│ Backend (Flask API) │
│ • Input validation │
│ • Feature encoding │
│ • Prediction endpoint │
│ • Coefficient endpoints │
└───────────────▲──────────────────────────┘
│
┌───────────────┴──────────────────────────┐
│ Model & Scoring Engine │
│ • Linear regression coefficients │
│ • Sigmoid normalization │
│ • Risk tiering │
│ • Feature contribution calculation │
└──────────────────────────────────────────┘


The original experimentation and model derivation were done in  
`Hackathon-2_Rajdeep.ipynb`, which acts as the **offline research and modeling layer**.

---

## 🧮 5. Model Architecture

### 5.1 Core Model

- **Model type**: Linear regression–based scoring model
- **Reason for choice**:
  - High interpretability
  - Clear direction and magnitude of feature impact
  - Suitable for early-stage risk estimation

### 5.2 Prediction Logic

1. Compute a linear score:

score = intercept + Σ(feature_value × coefficient)


2. Normalize using sigmoid:

risk_score = sigmoid(score)


3. Convert to risk level:
- `< 35%` → Low Risk
- `35% – 65%` → Medium Risk
- `> 65%` → High Risk

4. Extract top contributing features based on absolute contribution magnitude.

---

## 🧩 6. Feature Engineering

### 6.1 Feature Groups (51 Total)

**Numerical**
- Age
- Study_Hours
- Sleep_Hours
- Screen_Hours
- Outdoor_Acts

**Categorical (One-hot)**
- Gender (Male, Female, Prefer Not To Say)
- Academic Level (High School, Undergrad, Postgrad, Other)
- Support Network (Family, Friends, Counselor, None)
- Openness to Mental Health Discussion (Yes, Maybe, No)

**Psychological Scales (1–5, One-hot)**
- Academic Pressure
- Sleep Issues
- Stress Level
- Hopelessness
- Financial Comfort
- Institutional Support

**Target placeholders (not used for prediction)**
- Risk_3Level
- Risk_Bin

---

## 🔄 7. End-to-End Data Flow

User Input
↓
Frontend Form (multi-step)
↓
Backend API (/predict)
↓
Feature Encoding
↓
Linear Scoring + Sigmoid
↓
Risk Level & Contributions
↓
UI Rendering + Analytics


---

## 👤 8. User Flow

1. **Home Page**
   - Overview of the system
   - Navigation to Predict and Analytics

2. **Predict Page**
   - Step 1: Lifestyle metrics
   - Step 2: Personal information
   - Step 3: Psychological assessment

3. **Results Page**
   - Risk level
   - Risk score
   - Confidence
   - Top contributing factors (risk vs protective)

4. **Analytics Page**
   - Signed coefficient charts
   - Risk vs protective factor comparison
   - Top 10 risk factors
   - Top 10 protective factors

---

## 📊 9. Dashboard & Visual Analytics

The analytics dashboard visualizes **model internals**, not just outputs:

- **Signed Coefficient Bar Charts**
  - Red: risk-increasing features
  - Green: protective features

- **Risk vs Protective Comparison**
  - Shows magnitude of opposing effects

- **Top Risk Factors**
  - Features with highest positive coefficients

- **Top Protective Factors**
  - Features with strongest negative coefficients

- **Summary Cards**
  - Total features
  - Positive vs negative coefficients
  - Risk level count

This makes the model **auditable and explainable**, a key requirement in mental health–related systems.

---

## 🔌 10. Backend API Design

### `POST /predict`
Runs prediction on a single user input.

Returns:
- Risk score
- Risk level
- Confidence
- Feature contributions

### `GET /coefficients`
Returns:
- Model intercept
- All feature coefficients

### `GET /features`
Returns:
- Ordered feature list used by the model

---

## 🎨 11. Frontend Structure

Built with:
- HTML / CSS / JavaScript
- Multi-step form UI
- Responsive design
- Clear input grouping
- Tooltips and contextual help

Pages:
- Home
- Predict
- Analytics

---

## ▶️ 12. Running the Project

```bash
pip install -r requirements.txt
python app.py

Open in browser:

http://localhost:5000


dashboard/
├── frontend/
│   ├── index.html
│   ├── predict.html
│   ├── visuals.html
│   ├── styles.css
│   └── script.js
│
├── backend/
│   ├── load_model.py
│   ├── predict.py
│   └── utils.py
│
├── app.py
├── requirements.txt
└── Hackathon-2_Rajdeep.ipynb


🚀 14. Future Improvements

Replace linear model with logistic regression or ensemble models

Integrate real-world survey data

Add SHAP-style local explanations

Track longitudinal mental health trends

Institutional dashboards for educators

⚠️ 15. Ethical & Usage Notes

Not a diagnostic tool

No medical claims

Designed for educational and exploratory purposes only

Users with high risk should seek professional mental health support

Any real data must be handled ethically and securely

