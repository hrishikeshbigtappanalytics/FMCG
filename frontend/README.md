# FMCG Analytics Platform - Frontend

A modern React-based dashboard for FMCG analytics with three separate sections:
1. **Assortment Mix** - Product assortment optimization
2. **Churn Prediction** - Store/customer churn risk analysis
3. **Demand Forecast** - Demand forecasting and predictions

## Features

- **Three Independent Dashboards**: Each section is completely separate with its own data and visualizations
- **Interactive Visualizations**: Built with Recharts for beautiful, interactive charts
- **Real-time Filtering**: Filter data by store, cluster, region, city, brand, category
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Modern UI**: Clean, professional interface with smooth animations

## Installation

```bash
cd frontend
npm install
```

## Development

```bash
npm run dev
```

The application will start on `http://localhost:3000`

## Building for Production

```bash
npm run build
```

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── AssortmentMixDashboard.jsx    # Assortment optimization dashboard
│   │   ├── ChurnDashboard.jsx             # Churn prediction dashboard
│   │   ├── DemandForecastDashboard.jsx    # Demand forecast dashboard
│   │   └── Dashboard.css                  # Shared dashboard styles
│   ├── utils/
│   │   └── dataLoader.js                  # CSV data loading utilities
│   ├── App.jsx                            # Main app component
│   ├── App.css                            # App styles
│   ├── main.jsx                           # Entry point
│   └── index.css                          # Global styles
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Data Sources

The frontend loads CSV data from the `backend` directory:

### Assortment Mix
- `backend/Assortment mix/model_recommendation.csv`
- `backend/Assortment mix/model_forecast.csv`
- `backend/Assortment mix/agg_store_weekly_sales.csv`
- `backend/Assortment mix/model_cluster_summary.csv`
- `backend/Assortment mix/store_cluster_assignments.csv`

### Churn Prediction
- `backend/churn/fmcg_dashboard_data_3months_weekly.csv`

### Demand Forecast
- `backend/demand forecast/forecast_next_7_days_daily_granular (1).csv`
- `backend/demand forecast/actual_vs_pred_daily_granular (2).csv`
- `backend/demand forecast/product_info.csv`

## Features by Section

### Assortment Mix Dashboard
- Recommendation actions distribution (ADD/RETAIN/REMOVE)
- Confidence score distribution
- Top stores by recommendations
- Store cluster analysis
- Forecast and sales trends
- Filterable recommendation table

### Churn Prediction Dashboard
- Risk band distribution (Low/Medium/High)
- Churn score analysis
- Root cause analysis
- Region statistics
- Weekly churn trends
- High-risk store identification

### Demand Forecast Dashboard
- 7-day forecast visualization
- Actual vs predicted model validation
- Forecast by brand, category, city
- Top SKUs by forecast
- Model accuracy metrics (MAPE, MAE, RMSE)
- Detailed forecast table

## Technologies Used

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Recharts** - Charting library
- **PapaParse** - CSV parsing
- **date-fns** - Date utilities

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Notes

- The application expects CSV files to be accessible via HTTP (served from the backend directory)
- For production deployment, you may need to set up a backend API to serve the CSV data
- Large CSV files may take a moment to load - the UI shows a loading state during data fetch

