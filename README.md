# 🍔 NLP Food Reviews (Sentiment Analysis)

An end-to-end Sentiment Analysis web application that classifies food reviews (positive/negative) using a fine-tuned **BERT model**.

## 🚀 Features
* **Deep Learning Model:** Powered by BERT (Bidirectional Encoder Representations from Transformers) for high accuracy.
* **Dataset:** Trained on Yelp Restaurant Reviews.
* **Full Stack:** Includes a Python backend and a dedicated frontend interface.

## 📂 Project Structure
nlp_food_reviews/ ├── backend/ │ ├── sentiment_model_bert/ # BERT model configurations and tokenizer │ ├── main.py # Main backend script (API/Inference) │ └── yelp_restaurant_reviews.csv ├── frontend/ # User Interface files └── README.md


## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone [https://github.com/danishaliIT/nlp_food_reviews.git](https://github.com/danishaliIT/nlp_food_reviews.git)
cd nlp_food_reviews
2. Backend Setup
Navigate to the backend folder and install dependencies:

Bash

cd backend
pip install -r requirements.txt
(Note: If requirements.txt is missing, install manually: pip install torch transformers pandas flask)

3. Model Setup
Important: Due to GitHub file size limits, the heavy model weights (pytorch_model.bin) are not included in this repository.

When you run the script for the first time, the code may download the base BERT model.

OR You may need to run the training script locally to generate the fine-tuned model weights.

4. Run the Application
Bash

python main.py
📊 Dataset
The model is trained on the Yelp Restaurant Reviews dataset, focusing on text reviews to predict customer sentiment (Stars/Rating).

🤝 Contributing
Feel free to fork this repository and submit pull requests.

Author: Danish Ali (danishaliIT)


---

### ⚠️ Ek Important Cheez (Model Weights)
Aapne "heavy model" upload nahi kiya (jo sahi hai), lekin agar koi doosra banda `main.py` chalayega to kya code crash karega?

* **Agar `main.py` saved model load karne ki koshish karega** (jo wahan nahi hai), to error ayega.
* **Solution:** README mein maine "Model Setup" section add kar diya hai taake user ko pata ho ke usay shayad khud train karna parega ya weights download karne honge.

**Next Step:**
GitHub par **"Add a README"** button click karein (jo doosri image mein dikh raha hai) aur upar wala tex
