# backend/main.py
from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from transformers import BertTokenizer, TFBertForSequenceClassification
from tensorflow.keras.preprocessing.sequence import pad_sequences
import tensorflow as tf
import pickle
import os
import google.generativeai as genai
 # <-- Nayi Library

# Fix for Keras
os.environ["TF_USE_LEGACY_KERAS"] = "1"

app = FastAPI()

# --- CORS SETUP ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# 🔑 GEMINI SETUP (AI WRITER)
# ==========================================
# 👇👇👇 APNI API KEY YAHAN PASTE KAREIN 👇👇👇
GEMINI_API_KEY = "AIzaSyBvs7dJMviYzcCCH0KAamHWpua2-_ewXe8" 
# 👆👆👆👆👆👆👆👆👆👆👆👆👆👆👆👆👆👆👆👆

genai.configure(api_key=GEMINI_API_KEY)
# Hum tez wala model use karenge
# Hum Gemini 2.5 Pro use karenge jo sabse smart hai
generation_model = genai.GenerativeModel('gemini-flash-latest')

# ==========================================
# 🧠 LOAD MODELS (BERT & LSTM) - SAME AS BEFORE
# ==========================================
print("🔵 Loading Models...")
try:
    # BERT
    bert_path = "./sentiment_model_bert"
    bert_tokenizer = BertTokenizer.from_pretrained(bert_path)
    bert_model = TFBertForSequenceClassification.from_pretrained(bert_path)
    print("✅ BERT Loaded!")
    
    # LSTM
    lstm_model = tf.keras.models.load_model("lstm_model.h5")
    with open('tokenizer.pickle', 'rb') as handle:
        lstm_tokenizer = pickle.load(handle)
    print("✅ LSTM Loaded!")
except Exception as e:
    print(f"❌ Model Error: {e}")
    bert_model, lstm_model = None, None

# --- REQUEST BODY FOR PREDICTION ---
class RequestBody(BaseModel):
    text: str
    model_type: str

# ==========================================
# 🌟 NEW ENDPOINT: GENERATE REVIEWS (Gemini)
# ==========================================
@app.get("/generate-reviews")
async def generate_gemini_reviews(count: int = 5):
    print(f"🤖 Gemini is writing {count} reviews...")
    # Hum Gemini ko bolenge ke reviews ko '|||' se separate kare taake hum tor sakein
    prompt = f"Write exactly {count} short, realistic restaurant reviews. Mix positive and negative experiences like real customers. Separate each review strictly with a triple pipe separator like this: |||. Do not add numbering or extra introduction text."
    try:
        response = generation_model.generate_content(prompt)
        text_data = response.text
        # Text ko tor kar list bana rahe hain
        reviews_list = [r.strip() for r in text_data.split('|||') if r.strip()]
        # Ensure karte hain ke utne hi hon jitne mangay thay
        final_list = reviews_list[:count]
        print("✅ Reviews Generated!")
        return {"reviews": final_list}
    except Exception as e:
         print(f"❌ Gemini Error: {e}")
         return {"error": str(e), "reviews": []}

# ==========================================
# PREDICTION ENDPOINT (SAME AS BEFORE)
# ==========================================
@app.post("/predict")
def predict_sentiment(data: RequestBody):
    text = data.text
    model_type = data.model_type
    
    if model_type == "bert":
        if not bert_model: return {"error": "BERT missing"}
        inputs = bert_tokenizer(text, return_tensors="tf", padding=True, truncation=True, max_length=128)
        logits = bert_model(inputs).logits
        probs = tf.nn.softmax(logits, axis=1).numpy()[0]
        neg, pos = float(probs[0]), float(probs[1])
        return {"model": "BERT", "sentiment": "POSITIVE" if pos > neg else "NEGATIVE", "positive": pos, "negative": neg}

    elif model_type == "lstm":
        if not lstm_model: return {"error": "LSTM missing"}
        seq = lstm_tokenizer.texts_to_sequences([text])
        padded = pad_sequences(seq, maxlen=100)
        pred_score = float(lstm_model.predict(padded, verbose=0)[0][0])
        return {"model": "LSTM", "sentiment": "POSITIVE" if pred_score > 0.5 else "NEGATIVE", "positive": pred_score, "negative": 1.0 - pred_score}