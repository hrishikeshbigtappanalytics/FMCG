# FMCG Analytics Platform - Codebase Analysis

## Executive Summary

This is an **FMCG (Fast-Moving Consumer Goods) Analytics Platform** focused on retail analytics, demand forecasting, and assortment optimization. The project consists of a **React-based frontend dashboard** and a **data repository** with CSV datasets and Power BI dashboards.

**Project Type:** Full-Stack Analytics Platform  
**Architecture:** Frontend (React/Vite) + Data Repository (CSV/Power BI)  
**Primary Technology Stack:** React 18, Vite, Recharts, CSV Data Files, Power BI Dashboards

---

## 1. Project Structure

```
FMCG/
├── backend/                          # Data repository
│   ├── Assortment mix/              # Assortment optimization module
│   │   ├── dim_*.csv               # Dimension tables (star schema)
│   │   ├── fact_*.csv              # Fact tables
│   │   ├── agg_*.csv               # Aggregated tables
│   │   ├── model_*.csv             # ML model outputs
│   │   ├── gold_*.csv              # Analytics-ready data
│   │   ├── op_*.csv                # Operational tables
│   │   └── *.pbix                  # Power BI dashboards
│   ├── churn/                       # Churn prediction module
│   │   ├── fmcg_dashboard_data_3months_weekly.csv
│   │   └── churn_prediction.pbix
│   └── demand forecast/             # Demand forecasting module
│       ├── product_info.csv
│       ├── *_features*.csv         # Feature-engineered datasets
│       ├── forecast_*.csv          # Forecast outputs
│       ├── actual_vs_pred_*.csv    # Model validation
│       └── Demand forecast (3).pbix
│
└── frontend/                        # React web application
    ├── src/
    │   ├── components/
    │   │   ├── AssortmentMixDashboard.jsx
    │   │   ├── ChurnDashboard.jsx
    │   │   ├── DemandForecastDashboard.jsx
    │   │   └── Dashboard.css
    │   ├── utils/
    │   │   └── dataLoader.js       # CSV loading utilities
    │   ├── App.jsx                 # Main app with navigation
    │   ├── App.css                 # App-level styles
    │   ├── main.jsx                # Entry point
    │   └── index.css               # Global styles
    ├── public/
    │   └── backend/                # Symlinked/copied backend data
    ├── package.json
    ├── vite.config.js
    ├── setup-data.js               # Data setup script
    └── README.md
```

### Key Observations:
- **Full-stack implementation** with React frontend and CSV data backend
- **Three independent dashboards** for different analytics modules
- **Data-centric architecture** with CSV files as primary data storage
- **Power BI dashboards** (.pbix files) for additional visualization
- **Modern React stack** using Vite, React 18, and Recharts

---

## 2. Frontend Architecture

### 2.1 Technology Stack

**Core Framework:**
- **React 18.2.0** - UI framework
- **Vite 5.0.8** - Build tool and dev server
- **React Router DOM 6.20.0** - Navigation (configured but using state-based routing)

**Data Visualization:**
- **Recharts 2.10.3** - Charting library (Bar, Line, Pie, Area, Composed charts)

**Data Processing:**
- **PapaParse 5.4.1** - CSV parsing
- **date-fns 2.30.0** - Date utilities

**Development:**
- **@vitejs/plugin-react 4.2.1** - React plugin for Vite

### 2.2 Application Structure

**Main Application (`App.jsx`):**
- Tab-based navigation between three dashboards
- State management for active section
- Responsive header with gradient design
- Clean separation of concerns

**Dashboard Components:**

1. **AssortmentMixDashboard.jsx** (340 lines)
   - Loads: recommendations, forecasts, sales, clusters, store clusters
   - Features:
     - Recommendation actions distribution (ADD/RETAIN/REMOVE)
     - Confidence score distribution
     - Top stores by recommendations
     - Store cluster analysis
     - Forecast and sales trends
     - Filterable recommendation table
   - Filters: Store, Cluster

2. **ChurnDashboard.jsx** (408 lines)
   - Loads: churn prediction data
   - Features:
     - Risk band distribution (Low/Medium/High)
     - Churn score analysis
     - Root cause analysis
     - Region statistics
     - Weekly churn trends
     - High-risk store identification
   - Filters: Region, Risk Band

3. **DemandForecastDashboard.jsx** (423 lines)
   - Loads: forecast data, actual vs predicted, product info
   - Features:
     - 7-day forecast visualization
     - Actual vs predicted model validation
     - Forecast by brand, category, city
     - Top SKUs by forecast
     - Model accuracy metrics (MAPE, MAE, RMSE)
     - Detailed forecast table
   - Filters: City, Brand, Category

**Utilities (`dataLoader.js`):**
- `loadCSV()` - Async CSV loading with PapaParse
- `formatNumber()` - Number formatting
- `formatCurrency()` - Currency formatting (₹)
- `formatPercent()` - Percentage formatting

**Styling:**
- **App.css** - Application-level styles, header, navigation
- **Dashboard.css** - Dashboard-specific styles, charts, tables, responsive design
- Modern gradient design with purple/blue theme
- Fully responsive (mobile, tablet, desktop)
- Card-based layout with hover effects

### 2.3 Data Loading Strategy

**Current Implementation:**
- CSV files served from `/public/backend/` directory
- Setup script (`setup-data.js`) creates symlink or copies backend folder
- Async loading with Promise.all for parallel data fetching
- Error handling with fallback to empty arrays
- Loading states during data fetch

**Data Paths:**
- Assortment Mix: `/backend/Assortment mix/*.csv`
- Churn: `/backend/churn/*.csv`
- Demand Forecast: `/backend/demand forecast/*.csv`

**Note:** File paths include spaces in directory names (e.g., "Assortment mix", "demand forecast") which may cause issues in some environments.

### 2.4 Build Configuration

**Vite Config (`vite.config.js`):**
- React plugin enabled
- Server on port 3000
- File system access to parent directory (for backend data)
- Path alias `@` for `./src`
- Public directory configured

**Scripts:**
- `npm run dev` - Development server
- `npm run build` - Production build
- `npm run preview` - Preview production build
- `npm run setup` - Setup data files

---

## 3. Backend Data Architecture

### 3.1 Data Model Pattern

The project follows a **hybrid data warehouse architecture**:

1. **Star Schema Elements:**
   - Dimension tables (dim_*)
   - Fact tables (fact_*)
   - Aggregated tables (agg_*)

2. **Medallion Architecture (Partial):**
   - **Bronze:** Raw transaction data (transaction_sales.csv)
   - **Silver:** Cleaned/processed data (fact_* tables)
   - **Gold:** Analytics-ready data (gold_* tables, model_* outputs)

3. **Operational Layer:**
   - Operational tables (op_*) for business processes

### 3.2 Module Analysis

#### 3.2.1 Assortment Mix Module

**Purpose:** Optimize product assortment across retail stores using clustering, forecasting, and recommendation algorithms.

**Data Files Structure:**

**Dimension Tables:**
- `dim_sku.csv` - Product master (2,632+ SKUs)
  - Fields: sku, sku_code, sku_name, brand, category, subcategory, uom, pack_size, is_high_margin, price, status
- `dim_store.csv` - Store master (262+ stores)
  - Fields: store_id, store_name, cluster_id, cluster_name, region, area_type, store_type, store_size_sqft, latitude, longitude, population, competitor_index, open_date, status
- `dim_category.csv` - Category hierarchy
- `dim_region.csv` - Geographic regions
- `dim_storetype.csv` - Store type classifications
- `dim_date.csv` - Date dimension
- `dim_week.csv` - Week dimension

**Fact Tables:**
- `fact_assortment.csv` - Store-SKU presence data (689,000+ records)
  - Fields: store_id, sku, snapshot_date, presence_flag
- `fact_promotion.csv` - Promotion data
- `fact_stock.csv` - Inventory/stock levels
- `transaction_sales.csv` - Transaction-level sales (65,000+ transactions)
  - Fields: txn_id, store_id, sku, txn_date, units, unit_price, promo_id, customer_id

**Aggregated Tables:**
- `agg_cluster_assortment.csv` - Cluster-level assortment aggregations
- `agg_store_category_rollup.csv` - Store-category rollups
- `agg_store_weekly_sales.csv` - Weekly sales aggregations

**Model Outputs:**
- `model_forecast.csv` - Demand forecasts (297,000+ records)
  - Fields: store_id, sku, week_start_date, forecast_qty
- `model_recommendation.csv` - Assortment recommendations (24,700+ records)
  - Fields: store_id, sku, recommendation_date, action (ADD/RETAIN/REMOVE), recommended_qty, assortment_reason, reason_code, confidence, on_hand, in_transit, safety_stock
- `model_cluster_summary.csv` - Store clustering summary (14 clusters)
- `model_similarity.csv` - Store similarity matrix

**Operational Tables:**
- `op_reorder.csv` - Reorder recommendations (500+ records)
  - Fields: store_id, sku, plan_date, proposed_qty, final_qty, status, created_by, created_at
- `store_cluster_assignments.csv` - Store-to-cluster mappings

**Gold Layer (Analytics):**
- `gold_dynamic_plus.csv` - Enhanced analytics dataset
- `gold_dynamic_top_bottom.csv` - Top/bottom performers analysis
- `gold_dynamic_top_bottom_Latest.csv` - Latest top/bottom analysis

**Supporting Data:**
- `competitor_sales.csv` - Competitive intelligence
- `price_master.csv` - Pricing data
- `supplier_leadtime.csv` - Supply chain lead times

**Dashboards:**
- `Assortment_Mix.pbix` - Power BI dashboard
- `Assortment Mix Dashboard.docx` - Documentation
- `FMCG_Data_Pipeline_Documentation.docx` - Pipeline documentation

**Key Features:**
1. **Store Clustering:** 14 clusters based on characteristics (population, competitor index, etc.)
2. **Demand Forecasting:** Weekly forecasts at store-SKU level
3. **Assortment Recommendations:** AI-driven ADD/RETAIN/REMOVE recommendations with confidence scores
4. **Inventory Optimization:** Safety stock calculations, reorder points
5. **Competitive Analysis:** Competitor sales tracking

#### 3.2.2 Demand Forecast Module

**Purpose:** Predict future demand for products at various granularities (daily, weekly, quarterly).

**Data Files:**

**Input Data:**
- `product_info.csv` - Product master (17+ products)
  - Fields: sku_id, brand, category, sub_category
- `base_data_with_reasonable_features (1).csv` - Feature-engineered dataset
- `dataset_filled (1).csv` - Imputed dataset
- `dataset_with_new_features_with_geo_subcat.csv` - Enhanced features with geography and subcategory

**Model Outputs:**
- `actual_vs_pred_daily_granular (2).csv` - Model validation (3,500+ records)
  - Fields: sku_id, city, date, actual_qty, predicted_qty, brand, category, sub_category, node_cluster
- `forecast_next_7_days_daily_granular (1).csv` - 7-day ahead forecasts (527 records)
  - Fields: sku_id, city, date, forecast_qty, brand, category, sub_category
- `forecast_next_7_days_daily_granular (2).csv` - Updated 7-day forecasts
- `output1_work_with_features (1).csv` - Working dataset with features
- `output2_next_quarter_forecast_rf_with_features (1).csv` - Next quarter forecasts using Random Forest

**Dashboard:**
- `Demand forecast (3).pbix` - Power BI dashboard

**Key Features:**
1. **Multi-granularity Forecasting:** Daily and quarterly forecasts
2. **Geographic Segmentation:** City-level predictions
3. **Feature Engineering:** Includes geographic and subcategory features
4. **Model Validation:** Actual vs predicted comparisons
5. **Random Forest Model:** Uses RF algorithm for quarterly forecasts

#### 3.2.3 Churn Prediction Module

**Purpose:** Predict store/customer churn risk and identify at-risk accounts.

**Data Files:**

**Input Data:**
- `fmcg_dashboard_data_3months_weekly.csv` - 3-month weekly aggregated data (97,500+ records)
  - Fields: week_start_date, region, city, store_id, store_name, outlet_type, salesman_id, salesman_name, sku_id, sku_name, brand, category, sub_category, sku_price, sku_units, sku_sales, total_sales_store_week, total_orders_store_week, lines_per_bill, avg_order_value, promo_execution_pct, visit_count, expected_visits, strike_rate_pct, value_drop_pct, freq_drop_pct, order_drop_pct, churn_score, risk_band, root_cause, must_stock_flag, available_flag, oos_flag, assortment_compliance_pct, revenue_lost, return_rate_pct, segment, latitude, longitude

**Dashboard:**
- `churn_prediction.pbix` - Power BI dashboard

**Key Features:**
1. **Churn Scoring:** Numerical churn_score field
2. **Risk Segmentation:** risk_band classification (Low/Medium/High)
3. **Root Cause Analysis:** Identifies reasons (e.g., "Sales Value Drop; Promo Disengagement")
4. **Multi-dimensional Analysis:**
   - Sales metrics (value_drop_pct, freq_drop_pct, order_drop_pct)
   - Operational metrics (visit_count, strike_rate_pct)
   - Inventory metrics (oos_flag, assortment_compliance_pct)
5. **Revenue Impact:** Tracks revenue_lost due to churn risk
6. **Store Segmentation:** Gold/Silver/Bronze segments

---

## 4. Business Logic & Algorithms

### 4.1 Assortment Optimization

**Recommendation Logic:**
- **ADD:** New SKUs with consistent forecast demand
- **RETAIN:** Balanced supply and demand
- **REMOVE:** (Inferred from recommendation structure)

**Confidence Scoring:** 0-1 scale indicating recommendation reliability

**Safety Stock Calculation:** Included in recommendations

### 4.2 Demand Forecasting

**Approach:**
- Random Forest algorithm for quarterly forecasts
- Daily granular forecasts
- Geographic segmentation (city-level)
- Feature engineering with geo and subcategory features

### 4.3 Churn Prediction

**Indicators:**
- Sales value drop percentage
- Frequency drop percentage
- Order drop percentage
- Promo disengagement
- Out-of-stock occurrences
- Assortment compliance

**Risk Bands:** Low, Medium, High

---

## 5. Technology Stack Summary

### Frontend Stack:
- **React 18.2.0** - UI framework
- **Vite 5.0.8** - Build tool
- **Recharts 2.10.3** - Data visualization
- **PapaParse 5.4.1** - CSV parsing
- **date-fns 2.30.0** - Date utilities
- **React Router DOM 6.20.0** - Routing (configured)

### Backend/Data Stack:
- **CSV files** - Primary data storage
- **Power BI** - Additional visualization (.pbix files)
- **Microsoft Word** - Documentation (.docx files)

### Missing Components:
- **No backend API** (REST/GraphQL)
- **No database** (SQL Server, PostgreSQL, etc.)
- **No ETL scripts** (Python/R/SQL)
- **No version control** (Git repository structure visible)
- **No CI/CD** configuration
- **No testing** framework

---

## 6. Data Quality Observations

### Strengths:
1. **Well-structured schema** with clear dimension/fact separation
2. **Comprehensive data coverage:** Stores, SKUs, transactions, promotions
3. **Temporal data:** Date dimensions and time-series data
4. **Geographic data:** Latitude/longitude, regions, cities
5. **Rich features:** Multiple business metrics
6. **Frontend implementation** provides interactive data exploration

### Concerns:
1. **File naming inconsistencies:**
   - Spaces in directory names: `"Assortment mix"`, `"demand forecast"` (should use underscores)
   - Version numbers in filenames: `(1)`, `(2)`, `(3)`
   - Special characters: `(2).csv`

2. **Data freshness:**
   - Multiple versions of same files suggest iterative processing
   - No clear indication of data refresh schedule

3. **Data volume:**
   - Large CSV files (some with 600K+ rows) may have performance issues
   - No partitioning strategy visible
   - Frontend loads entire CSV files into memory

4. **Data access:**
   - CSV files served as static assets (no API layer)
   - No pagination or lazy loading for large datasets
   - Potential CORS issues in production

---

## 7. Key Findings

### 7.1 Business Capabilities

The platform supports:
1. **Assortment Optimization:** AI-driven product mix recommendations
2. **Demand Forecasting:** Multi-horizon predictions (daily, weekly, quarterly)
3. **Churn Management:** Proactive risk identification
4. **Inventory Management:** Reorder recommendations
5. **Competitive Intelligence:** Competitor tracking
6. **Store Clustering:** Similar store grouping for recommendations
7. **Interactive Dashboards:** Web-based visualization and exploration

### 7.2 Technical Strengths

1. **Modern Frontend:**
   - React 18 with hooks and functional components
   - Responsive design with mobile support
   - Clean component architecture
   - Efficient data processing with useMemo
   - Good separation of concerns

2. **Data Organization:**
   - Well-structured star schema
   - Clear separation of dimensions, facts, and aggregations
   - Model outputs clearly separated

3. **User Experience:**
   - Interactive filtering
   - Multiple visualization types
   - Loading states
   - Error handling

### 7.3 Technical Gaps

1. **No Automation:**
   - Data processing appears manual
   - No ETL pipelines visible
   - No scheduled jobs
   - No data refresh automation

2. **No Code Repository:**
   - Model training code not present
   - Data transformation logic missing
   - No API for data access
   - No backend services

3. **Scalability Concerns:**
   - CSV files don't scale well
   - No database for concurrent access
   - Frontend loads entire datasets into memory
   - No pagination or virtualization for large tables

4. **Version Control:**
   - No Git repository visible
   - File versioning through naming (not ideal)

5. **Production Readiness:**
   - No environment configuration
   - No error logging/monitoring
   - No authentication/authorization
   - Static file serving may have CORS issues

---

## 8. Recommendations

### 8.1 Immediate Actions

1. **Standardize File Naming:**
   - Remove spaces: `demand forecast` → `demand_forecast`
   - Remove version numbers from filenames
   - Use consistent naming convention (snake_case)

2. **Improve Data Loading:**
   - Implement pagination for large CSV files
   - Add data caching
   - Consider lazy loading for tables
   - Add error boundaries in React

3. **Add Version Control:**
   - Initialize Git repository
   - Create .gitignore for large CSV files and node_modules
   - Version control code and configuration

### 8.2 Short-term Improvements

1. **Backend API:**
   - Create REST API for data access
   - Implement pagination and filtering server-side
   - Add data caching layer
   - Enable real-time dashboard updates

2. **Database Migration:**
   - Move to SQL Server/PostgreSQL
   - Implement proper indexing
   - Set up data partitioning
   - Create views for common queries

3. **ETL Pipeline:**
   - Create Python/SQL scripts for data processing
   - Implement incremental loads
   - Add data quality checks
   - Automate data refresh

4. **Frontend Enhancements:**
   - Add error boundaries
   - Implement data caching
   - Add loading skeletons
   - Improve error messages
   - Add data export functionality

### 8.3 Long-term Enhancements

1. **Cloud Migration:**
   - Azure Synapse / AWS Redshift / Snowflake
   - Data lake architecture
   - Automated data pipelines
   - Scalable infrastructure

2. **ML Ops:**
   - Model versioning (MLflow)
   - Automated retraining
   - A/B testing framework
   - Model monitoring

3. **Advanced Features:**
   - User authentication and authorization
   - Custom dashboard creation
   - Data export/import
   - Scheduled reports
   - Alerting system

4. **Data Governance:**
   - Data catalog
   - Lineage tracking
   - Access controls
   - Audit logging

5. **Testing & Quality:**
   - Unit tests for React components
   - Integration tests for data loading
   - E2E tests for critical flows
   - Data quality tests

---

## 9. Data Dictionary Summary

### Key Entities:

| Entity | Count | Description |
|--------|-------|-------------|
| Stores | 262+ | Retail store locations |
| SKUs | 2,632+ | Product catalog |
| Transactions | 65,000+ | Sales transactions |
| Clusters | 14 | Store clusters |
| Forecasts | 297,000+ | Demand forecasts |
| Recommendations | 24,700+ | Assortment recommendations |

### Key Metrics Tracked:

- **Sales Metrics:** Units, revenue, order value, order frequency
- **Inventory Metrics:** On-hand, in-transit, safety stock, OOS flags
- **Operational Metrics:** Visit count, strike rate, promo execution
- **Churn Metrics:** Churn score, risk band, revenue lost
- **Forecast Metrics:** Predicted quantities, actual vs predicted

---

## 10. Code Quality Assessment

### Frontend Code Quality:

**Strengths:**
- ✅ Modern React patterns (hooks, functional components)
- ✅ Good component separation
- ✅ Efficient memoization with useMemo
- ✅ Responsive design
- ✅ Error handling in data loading
- ✅ Clean, readable code

**Areas for Improvement:**
- ⚠️ No TypeScript (JavaScript only)
- ⚠️ No unit tests
- ⚠️ No error boundaries
- ⚠️ Hardcoded data paths
- ⚠️ No environment configuration
- ⚠️ Limited error messages for users

### Data Quality:

**Streths:**
- ✅ Well-structured schema
- ✅ Comprehensive coverage
- ✅ Clear relationships

**Areas for Improvement:**
- ⚠️ File naming inconsistencies
- ⚠️ Multiple file versions
- ⚠️ No data validation visible
- ⚠️ No data freshness indicators

---

## 11. Conclusion

This is a **well-structured analytics platform** with a **modern React frontend** and comprehensive data coverage. The frontend provides interactive dashboards for three key analytics modules, while the backend contains rich datasets following data warehouse best practices.

**Primary Strengths:**
- Modern, responsive React frontend
- Comprehensive business coverage
- Clear data organization
- Rich feature set
- Multiple analytical use cases
- Interactive visualizations

**Primary Gaps:**
- No backend API or database
- CSV-based storage (scalability concerns)
- No version control visible
- Manual data processing
- No automation or ETL pipelines
- Limited production readiness features

**Recommended Next Steps:**
1. Add version control (Git)
2. Standardize file naming
3. Create backend API
4. Migrate to database
5. Implement ETL automation
6. Add testing framework
7. Improve production readiness

---

**Analysis Date:** 2025-01-17  
**Analyst:** AI Codebase Analysis  
**Project:** FMCG Analytics Platform  
**Version:** 2.0 (Updated with Frontend Analysis)
