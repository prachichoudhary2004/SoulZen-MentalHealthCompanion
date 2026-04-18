# 🌿 SoulZen Mental Health Wellness Application

![GitHub stars](https://img.shields.io/github/stars/prachichoudhary2004/SoulZen-MentalHealthCompanion?style=social)
![GitHub forks](https://img.shields.io/github/forks/prachichoudhary2004/SoulZen-MentalHealthCompanion?style=social)
![GitHub issues](https://img.shields.io/github/issues/prachichoudhary2004/SoulZen-MentalHealthCompanion)
![GitHub license](https://img.shields.io/github/license/prachichoudhary2004/SoulZen-MentalHealthCompanion)

SoulZen is a comprehensive, full-stack mental health and wellness platform designed to provide accessible support through interactive tools. It empowers users to self-assess their mental well-being, learn about mental health, relax with peaceful music, practice yoga poses, build habits, and receive empathetic support from an AI chatbot — all within a beautifully designed, modern interface.

## ✨ Features

- **🧠 Interactive Dashboard & Habit Tracker**
  A personalized dashboard to track daily mood, habits (sleep, water, activity, meditation), and focus time. It provides a visual representation of your wellness journey.
- **💬 Grace AI – Empathic AI Companion**
  Powered by Groq API, Grace is an intelligent chatbot designed to provide empathetic conversation, emotional support, and motivation whenever users need someone to talk to. Available via a dedicated immersive page and a floating dashboard widget.
- **🤝 Community Support**
  A safe space to share thoughts, experiences, and receive support from the SoulZen community anonymously or publicly.
- **👩‍⚕️ Professional Therapy Directory**
  Find and connect with mental health professionals and therapists tailored to your needs.
- **🧘 Wellness & Relaxation Tools**
  Includes guided yoga poses, a Pomodoro timer for focus, breathing exercises, and a curated collection of soothing music tracks (Peace Box) to help users unwind.
- **📝 Mood Tracking & Reflection**
  Daily check-ins and journal prompts to reflect on your day and monitor your emotional state over time.
- **📚 Informative Blogs & Resources**
  A curated collection of articles focused on mental health topics like anxiety, depression, stress management, mindfulness, and self-care.
- **🔒 Secure User Authentication**
  Robust user registration and login system ensuring your data and journal entries remain private and secure.

---

## 🧰 Technologies Used

**Frontend (Vanilla Architecture):**
- **HTML5, CSS3, JavaScript (ES6+)**: Core structure, styling, and interactive logic.
- **Chart.js**: For rendering mood and progress charts on the dashboard.
- **Bootstrap 4 / FontAwesome**: For responsive layout and iconography.

**Backend (Node.js API):**
- **Node.js & Express.js**: RESTful API to handle client requests, authentication, and database operations.
- **MongoDB & Mongoose**: NoSQL database for flexible and scalable data storage (users, posts, therapists, mood logs).
- **JSON Web Tokens (JWT) & bcryptjs**: For secure user authentication and password hashing.
- **Groq API**: Integration for the highly responsive Grace AI chatbot.

---

## 🚀 Getting Started

Follow these instructions to set up the project locally for development and testing.

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher)
- [MongoDB](https://www.mongodb.com/) (running locally or a MongoDB Atlas URI)
- A [Groq API Key](https://console.groq.com/) for the AI Chatbot

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/SoulZen-MentalHealthCompanion.git
   cd SoulZen-MentalHealthCompanion
   ```

2. **Setup the Backend:**
   ```bash
   cd backend
   npm install
   ```

3. **Environment Variables:**
   Create a `.env` file in the `backend` directory based on `.env.example`:
   ```env
   PORT=4000
   MONGODB_URI=mongodb://127.0.0.1:27017/soulzen
   JWT_SECRET=your_super_secret_jwt_key
   CLIENT_ORIGIN=http://127.0.0.1:5500 # or wherever your frontend is hosted
   GROQ_API_KEY=your_groq_api_key_here
   ```

4. **Seed the Database (Optional but recommended):**
   To populate the database with initial therapists and community posts:
   ```bash
   node seed_therapists.js
   node seedPosts.js
   ```

5. **Run the Backend Server:**
   ```bash
   npm run dev
   ```
   The backend server will start on `http://localhost:4000`.

6. **Run the Frontend:**
   Since the frontend is built with vanilla HTML/JS/CSS, you can serve it using a local static server. We recommend using the VS Code [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension.
   - Open the project root in VS Code.
   - Right-click `html/Login.html` and select **"Open with Live Server"**.
   - Navigate to the frontend in your browser.

---

## 📂 Project Structure

```text
SoulZen-MentalHealthCompanion/
├── backend/               # Node.js Express API server
│   ├── controllers/       # Route logic (auth, chat, community, etc.)
│   ├── middlewares/       # Auth verification & validation
│   ├── models/            # Mongoose schemas (User, Post, Therapist)
│   ├── routes/            # Express route definitions
│   └── server.js          # Main entry point for the backend
├── css/                   # Stylesheets for various components
├── html/                  # Vanilla HTML pages (Dashboard, Grace AI, Community, etc.)
├── scripts/               # Frontend JavaScript logic
├── images file/           # Image assets used across the app
├── Music-audio/           # Audio files for relaxation tools
├── style.css              # Main global stylesheet
├── main.js                # Core frontend utility scripts
└── README.md              # Project documentation
```

---

> “Mental health is a journey, and SoulZen is here to walk alongside you.”
