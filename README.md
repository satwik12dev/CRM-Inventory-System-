# 📦 CRM Inventory System

A modern **Full Stack CRM Inventory Management System** built using the **MERN Stack (React, Node.js, Express.js, MySQL)**. The application helps businesses efficiently manage inventory, monitor stock levels, receive low-stock alerts, and maintain product records through a clean and responsive dashboard.

---

## 🚀 Features

### 🔐 Authentication
- User Registration & Login
- JWT Authentication
- Protected Routes
- Secure Password Hashing using bcrypt

### 📦 Inventory Management
- Add Products
- Update Product Details
- Delete Products
- Upload Product Images
- Search Products
- View Product Details

### 📊 Dashboard
- Total Products
- Inventory Value
- In Stock Products
- Low Stock Products
- Out of Stock Products
- Recent Activity Section

### 📧 Low Stock Alert
- Automatic Email Notification
- Sends alert when stock falls below the threshold
- Prevents duplicate alert emails

### 🎨 Modern UI
- Responsive Dashboard
- Fixed Sidebar
- Product Cards
- Product Table View
- Smooth Animations
- Image Preview
- Mobile Friendly

---

# 🛠️ Tech Stack

## Frontend
- React.js
- React Router DOM
- Axios
- CSS3

## Backend
- Node.js
- Express.js
- JWT
- bcrypt
- Multer
- Nodemailer

## Database
- MySQL

---

# 📂 Project Structure

```
CRM-Inventory-System
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── uploads/
│   ├── config/
│   ├── app.js
│   └── package.json
│
└── README.md
```

---

# ⚙️ Installation

## 1. Clone Repository

```bash
git clone https://github.com/satwik12dev/CRM-Inventory-System-.git
```

Move into the project

```bash
cd CRM-Inventory-System-
```

---

## 2. Install Frontend Dependencies

```bash
cd client
npm install
```

---

## 3. Install Backend Dependencies

```bash
cd ../server
npm install
```

---

# 🔑 Environment Variables

Create a `.env` file inside the **server** folder.

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=inventory

JWT_SECRET=your_jwt_secret

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

---

# ▶️ Run the Project

### Start Backend

```bash
cd server
npm run dev
```

### Start Frontend

```bash
cd client
npm run dev
```

The application will run on:

Frontend

```
http://localhost:5173
```

Backend

```
http://localhost:5000
```

---

# 📸 Screenshots

> Add screenshots here

### Login Page

```
screenshots/login.png
```

### Dashboard

```
screenshots/dashboard.png
```

### Product Management

```
screenshots/products.png
```

### Add Product

```
screenshots/add-product.png
```

---

# 📌 API Endpoints

## Authentication

| Method | Endpoint | Description |
|---------|----------|-------------|
| POST | `/inventory/signup` | Register User |
| POST | `/inventory/login` | Login User |
| GET | `/inventory/user_profile` | Get Profile |

---

## Products

| Method | Endpoint | Description |
|---------|----------|-------------|
| GET | `/inventory/get-products` | Fetch Products |
| POST | `/inventory/add-products` | Add Product |
| PATCH | `/inventory/update/:id` | Update Product |
| DELETE | `/inventory/delete-product/:id` | Delete Product |

---

## Activity

| Method | Endpoint |
|---------|----------|
| GET | `/inventory/activity` |

---

## Low Stock Alert

| Method | Endpoint |
|---------|----------|
| POST | `/inventory/send-low-stock-alert` |

---

# 🎯 Future Improvements

- Barcode Scanner
- Sales Management
- Purchase Management
- Supplier Management
- Export Reports (Excel/PDF)
- Dark Mode
- Admin Dashboard
- Analytics & Charts
- Multi-user Role Management

---

# 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a new branch

```bash
git checkout -b feature-name
```

3. Commit your changes

```bash
git commit -m "Added new feature"
```

4. Push to your branch

```bash
git push origin feature-name
```

5. Create a Pull Request

---

# 👨‍💻 Author

**Satwik Saxena**

- GitHub: https://github.com/satwik12dev
- Portfolio: https://satwik-12-dev.vercel.app/

---

# ⭐ Support

If you found this project helpful, consider giving it a ⭐ on GitHub!

---
