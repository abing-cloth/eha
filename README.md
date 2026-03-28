# Navexa WMS - Warehouse Management Dashboard

A modern, clean warehouse management dashboard built with **React + Vite**, containerized with **Docker**.

![Dashboard Preview](https://img.shields.io/badge/React-18-blue?logo=react) ![Vite](https://img.shields.io/badge/Vite-5-purple?logo=vite) ![Docker](https://img.shields.io/badge/Docker-Ready-blue?logo=docker)

## Features

- **Real-time Stats** — Total products, inbound/outbound tracking, low stock alerts with sparkline charts
- **Stock Movement** — Weekly inbound vs outbound bar chart with hover tooltips
- **Category Distribution** — Interactive donut chart with category breakdown
- **Recent Activity** — Live table of warehouse movements with status badges
- **Warehouse Zones** — Real-time capacity monitoring per zone
- **Collapsible Sidebar** — Full navigation with smooth transitions
- **Responsive Design** — Works on desktop, tablet, and mobile
- **Dark Theme** — Clean, professional dark UI

## Tech Stack

- React 18
- Vite 5
- Lucide React (icons)
- CSS Variables (theming)
- Docker + Nginx (production)

---

## Quick Start

### Option 1: Docker (Recommended)

```bash
# Build and run
docker-compose up --build

# Access at http://localhost:3000
```

### Option 2: Docker (Manual)

```bash
# Build image
docker build -t navexa-wms ./frontend

# Run container
docker run -d -p 3000:80 --name navexa-wms navexa-wms

# Access at http://localhost:3000
```

### Option 3: Local Development

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev

# Access at http://localhost:5173
```

### Build for Production

```bash
cd frontend
npm run build
npm run preview
```

---

## Project Structure

```
inventoryeha/
├── frontend/                      # React frontend app
│   ├── src/
│   │   ├── components/            # React components
│   │   ├── utils/                 # Helper utilities
│   │   ├── App.jsx                # Main layout
│   │   ├── api.js                 # API client
│   │   └── main.jsx               # Entry point
│   ├── public/
│   ├── Dockerfile                 # Multi-stage Docker build
│   ├── nginx.conf                 # Nginx config for SPA
│   ├── vite.config.js             # Vite configuration
│   └── package.json
├── backend/                       # Node.js/Express API
│   ├── routes/                    # API route handlers
│   ├── server.js                  # Express server
│   ├── database.js                # DB connection
│   └── schema.sql                 # Database schema
├── ml-service/                    # Python ML service
│   ├── app.py                     # Flask API
│   ├── models.py                  # ML models
│   └── database.py                # DB connection
├── docs/                          # Documentation
├── docker-compose.yml             # Production Docker config
├── docker-compose.dev.yml         # Dev Docker config
├── deploy.sh                      # Deployment script
└── README.md
```

---

## Customization

### Theme Colors

All colors are defined as CSS variables in `frontend/src/index.css`:

```css
:root {
  --accent: #6C5CE7;      /* Primary accent */
  --green: #00D68F;        /* Success / Inbound */
  --blue: #54A0FF;         /* Info / Outbound */
  --orange: #FDCB6E;       /* Warning */
  --cyan: #00CECE;         /* Secondary accent */
}
```

### Adding New Pages

1. Create component in `frontend/src/components/`
2. Add navigation item in `Sidebar.jsx`
3. Conditionally render in `App.jsx` based on `activeNav`

---

## License

MIT
