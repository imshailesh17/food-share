# 🍲 Food Share

**Food Share** is a full-stack, production-ready web application designed to bridge the gap between food surplus and food insecurity. It provides a seamless, real-time platform where event hosts, restaurants, or individuals can post details of surplus food, and people in need can claim it based on their location and GPS distance.

## 🌐 Live Demo
👉 **[Check out the Live App Here](https://food-share-wine.vercel.app/)**

## ✨ Key Features
*   **Secure Authentication:** User registration and login using JWT (JSON Web Tokens) and bcrypt password hashing.
*   **Post Surplus Food:** Users can upload an image, add quantity, area, pickup deadline, and capture their real-time GPS location.
*   **Location-Based Search:** Filter available food by Pincode/Area.
*   **Real-time Distance Calculation:** Uses the Haversine formula to show exactly how far the food is from the user's current location (e.g., "📍 1.2 km away").
*   **Interactive Map:** View food locations on a live Leaflet map.
*   **Dynamic Claiming System:** Users can claim a specific number of portions. The backend uses SQL Transactions to prevent race conditions (no double-claiming the last plate).
*   **User Dashboard ("My Activity"):** Track food you've posted and food you've claimed.
*   **Post Management:** Mark food as "Picked Up" or "Delete" it securely (only the owner can manage their posts).
*   **Premium UI/UX:** Built with Tailwind CSS, custom modals, and toast notifications.

## 💻 Tech Stack
*   **Frontend:** React.js, Vite, Tailwind CSS, React Router, Axios, Leaflet (Maps), React Hot Toast.
*   **Backend:** Node.js, Express.js, Multer (Image uploads), JWT, bcrypt.
*   **Database:** MySQL (Hosted on TiDB Cloud - Serverless).
*   **Deployment:** Frontend on **Vercel**, Backend on **Render**.

## 🚀 How to Run Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/imshailesh17/food-share.git
   cd food-share
