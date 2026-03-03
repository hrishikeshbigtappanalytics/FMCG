# FMCG Analytics Platform - Quick Reference Guide

## Project Structure

```
FMCG/
├── backend/
│   ├── Assortment mix/          # Product assortment optimization
│   │   ├── dim_*.csv            # Dimension tables
│   │   ├── fact_*.csv           # Fact tables
│   │   ├── agg_*.csv            # Aggregated tables
│   │   ├── model_*.csv          # ML model outputs
│   │   ├── gold_*.csv           # Analytics-ready data
│   │   ├── op_*.csv             # Operational tables
│   │   └── *.pbix               # Power BI dashboards
│   │
│   ├── churn/                   # Churn prediction
│   │   ├── fmcg_dashboard_data_3months_weekly.csv
│   │   └── churn_prediction.pbix
│   │
│   └── demand forecast/         # Demand forecasting
│       ├── product_info.csv
│       ├── *_features*.csv      # Feature-engineered datasets
│       ├── forecast_*.csv        # Forecast outputs
│       ├── actual_vs_pred_*.csv  # Model validation
│       └── Demand forecast (3).pbix
│
└── frontend/                    # Empty - to be implemented
```

## Key Data Files

### Assortment Mix Module

| File | Records | Purpose |
|------|---------|---------|
| `dim_sku.csv` | 2,632+ | Product master data |
| `dim_store.csv` | 262+ | Store master data |
| `fact_assortment.csv` | 689,000+ | Store-SKU presence |
| `transaction_sales.csv` | 65,000+ | Sales transactions |
| `model_forecast.csv` | 297,000+ | Demand forecasts |
| `model_recommendation.csv` | 24,700+ | Assortment recommendations |
| `op_reorder.csv` | 500+ | Reorder suggestions |

### Demand Forecast Module

| File | Records | Purpose |
|------|---------|---------|
| `product_info.csv` | 17+ | Product catalog |
| `forecast_next_7_days_daily_granular (1).csv` | 527 | 7-day forecasts |
| `actual_vs_pred_daily_granular (2).csv` | 3,500+ | Model validation |
| `output2_next_quarter_forecast_rf_with_features (1).csv` | - | Quarterly forecasts |

### Churn Module

| File | Records | Purpose |
|------|---------|---------|
| `fmcg_dashboard_data_3months_weekly.csv` | 97,500+ | Churn analysis data |

## Data Model Relationships

```
dim_store (1) ──< (M) fact_assortment (M) >── (1) dim_sku
     │                                              │
     │                                              │
     └──< (M) transaction_sales (M) >── (1) ────────┘
     │
     └──< (M) model_forecast (M) >── (1) dim_sku
     │
     └──< (M) model_recommendation (M) >── (1) dim_sku
```

## Key Business Metrics

### Assortment Optimization
- **Actions:** ADD, RETAIN, REMOVE
- **Confidence:** 0-1 scale
- **Safety Stock:** Calculated per SKU-store
- **On-hand, In-transit:** Inventory levels

### Demand Forecasting
- **Granularity:** Daily, Weekly, Quarterly
- **Geography:** City-level
- **Model:** Random Forest (quarterly)
- **Validation:** Actual vs Predicted

### Churn Prediction
- **Churn Score:** Numerical (0-1 likely)
- **Risk Band:** Low, Medium, High
- **Root Causes:** Sales drop, Promo disengagement, etc.
- **Revenue Lost:** Quantified impact

## Store Clustering

**14 Clusters** based on:
- Population
- Competitor index
- Store type
- Geographic region
- Area type (Urban/Suburban/Rural)

## Common Data Fields

### Store Fields
- `store_id`, `store_name`, `cluster_id`, `region`, `area_type`, `store_type`, `latitude`, `longitude`, `population`, `competitor_index`

### SKU Fields
- `sku`, `sku_code`, `sku_name`, `brand`, `category`, `subcategory`, `price`, `is_high_margin`

### Transaction Fields
- `txn_id`, `store_id`, `sku`, `txn_date`, `units`, `unit_price`, `promo_id`, `customer_id`

### Forecast Fields
- `store_id`/`sku_id`, `date`/`week_start_date`, `forecast_qty`, `actual_qty`, `predicted_qty`

## Power BI Dashboards

1. **Assortment_Mix.pbix** - Assortment optimization dashboard
2. **Demand forecast (3).pbix** - Demand forecasting dashboard
3. **churn_prediction.pbix** - Churn analysis dashboard

## Data Refresh Pattern

Based on file naming and structure:
- **Weekly:** Aggregated sales data
- **Daily:** Forecasts and recommendations
- **Ad-hoc:** Model outputs and gold layer

## File Naming Issues

⚠️ **Issues to Fix:**
- Spaces in directory names: `"demand forecast"` → `demand_forecast`
- Version numbers in filenames: `(1)`, `(2)`, `(3)`
- Special characters: `(2).csv`

## Next Steps Checklist

- [ ] Standardize file naming
- [ ] Add README with data dictionary
- [ ] Initialize Git repository
- [ ] Create .gitignore for large files
- [ ] Document data refresh process
- [ ] Add source code (if exists elsewhere)
- [ ] Plan database migration
- [ ] Design ETL pipeline
- [ ] Create API layer
- [ ] Develop frontend

