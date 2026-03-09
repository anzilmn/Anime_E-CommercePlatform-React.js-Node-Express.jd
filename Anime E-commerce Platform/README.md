# 🌸 ANZIL ANIME STORE

> Premium Full-Stack Anime E-Commerce Platform

## 🚀 Quick Start

```bash
# 1. Install dependencies
cd backend && npm install
cd ../frontend && npm install

# 2. Start MongoDB (must be running)
mongod --dbpath /tmp/mongodb

# 3. Start Backend (in backend folder)
npm run dev

# 4. Start Frontend (in frontend folder)
npm start
```

## 🔐 Login
- **Admin**: username `admin` / password `admin`
- **Users**: Register at /register

## 📄 Pages
| Page | URL |
|------|-----|
| Home | http://localhost:3000 |
| Shop | http://localhost:3000/shop |
| Cart | http://localhost:3000/cart |
| Login | http://localhost:3000/login |
| Admin | http://localhost:3000/admin |

## 🛠 Tech Stack
- **Frontend**: React 18, React Router v6, Recharts, Framer Motion
- **Backend**: Node.js, Express, MongoDB, JWT, bcrypt
- **Design**: Custom CSS, Orbitron + Rajdhani fonts, anime aesthetic

## 📡 API Endpoints
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register  
- `GET /api/products` - List products (with filters)
- `GET /api/categories` - List categories
- `POST /api/orders` - Create order (auth required)
- `GET /api/analytics` - Admin analytics
