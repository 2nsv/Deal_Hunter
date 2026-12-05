
<div align="center">

  <img src="assets/deal-hunter-banner.png" alt="Deal Hunter Banner" width="100%">

  # Deal Hunter

  **Multi-Marketplace Product Intelligence and Price Comparison Platform**

  An integrated data engineering project that collects, processes, and analyzes product data from major Egyptian e-commerce platforms to help users compare prices and discover better deals.

</div>

---

## Project Overview

Deal Hunter is a data-driven product comparison platform designed to bring product information from multiple Egyptian e-commerce marketplaces into one unified experience.

The project focuses on building an automated data pipeline that collects product data, transforms and standardizes it using the Medallion Architecture, and prepares curated datasets for consumption by a web application.

By consolidating product information, prices, ratings, availability, and discounts, Deal Hunter enables users to compare products across different stores and make more informed purchasing decisions.

## Data Sources

The platform currently collects product data from four marketplaces:

| Marketplace | Source |
|---|---|
| Amazon Egypt | Amazon.eg |
| Noon Egypt | Noon.com |
| Dream 2000 | Dream2000.com |
| Dubai Phone | DubaiPhone.com |

### Supported Product Categories

1. Mobile Phones
2. Tablets
3. Laptops
4. Desktops
5. Monitors
6. TVs
7. Wearables
8. Smart Pens and Styli

## Key Features

### Product Comparison
- Unified product search across supported marketplaces.
- Compare product prices between different stores.
- View product ratings and review counts.
- Access product availability and store information.

### Deal Analysis
- Analyze advertised discounts against prices available across the collected marketplaces.
- Identify potentially misleading promotions through cross-store price comparison.
- Discover competitive offers through the Top Ranked Hot Deals section.

### Price Tracking
- Daily price history for supported products.
- Track price changes over time using collected data.

### Budget-Based Filtering
- Filter products according to a specified budget.
- Narrow down available products based on purchasing limits.

### Product Availability
Products are classified using availability labels:
- In Stock
- Out of Stock
- Low Stock

### Analytics Dashboard

The analytics dashboard provides insights into marketplace performance, pricing, and product distribution.

Available analytical views include:

- Store Price Win Rate
- In-Stock Reliability
- Average Discount by Store
- Store Competitive Breakdown
- Top Brands by Offer Volume
- Brand Pricing and Catalog Summary

## Data Engineering Architecture

Deal Hunter follows an automated data engineering workflow built around cloud storage, distributed data processing, and a Medallion Architecture.

### End-to-End Workflow

<div align="center">
  <img src="assets/deal-hunter-workflow.jpeg" alt="Deal Hunter Data Engineering Workflow" width="100%">
  <p><em>End-to-end data collection, processing, storage, and application workflow.</em></p>
</div>

### Pipeline Stages

**1. Data Collection**

Python-based web scrapers collect product information from the supported marketplaces using:

- Python
- BeautifulSoup
- Selenium

**2. Automated Execution and Data Upload**

GitHub Actions automates the scraping workflows and handles uploading the collected datasets to Azure Data Lake Storage Gen2.

**3. Cloud Data Storage — Bronze Layer**

Raw datasets are stored in Azure Data Lake Storage Gen2, organized by marketplace and maintained as the initial layer of the pipeline.

**4. Data Transformation — Silver Layer**

Azure Databricks and PySpark are used to clean, standardize, and transform the raw datasets.

This stage focuses on improving data quality, handling missing values, standardizing product information, and preparing structured datasets for further processing.

**5. Curated Data — Gold Layer**

The transformed data is organized into curated, application-ready datasets and stored in the Gold Layer using Databricks tables.

**6. Data Export and Application Consumption**

Curated Gold Layer data is exported into JSON files to provide the website with structured product and analytics data.

**7. Web Application**

The React-based website presents the processed data through product comparison, deal analysis, filtering, and analytics interfaces.

> **Architecture Note:** Flask API integration is planned as a future development stage. The current website consumes exported JSON data.

## Technology Stack

| Area | Technologies |
|---|---|
| Programming | Python, SQL |
| Web Scraping | BeautifulSoup, Selenium |
| Data Processing | Pandas, Apache Spark, PySpark |
| Cloud Platform | Microsoft Azure |
| Cloud Storage | Azure Data Lake Storage Gen2 |
| Data Processing Platform | Azure Databricks |
| Data Architecture | Medallion Architecture |
| Data Storage Format | Delta Tables |
| Workflow Automation | GitHub Actions, Databricks Jobs |
| Frontend | React, TypeScript, Vite |
| UI and Styling | Tailwind CSS, Lucide Icons |
| Data Visualization | Recharts |

## Application Interface

### Homepage

<div align="center">
  <img src="assets/screenshots/homepage.png" alt="Deal Hunter Homepage" width="100%">
</div>

### Product Comparison

<div align="center">
  <img src="assets/screenshots/product-comparison.png" alt="Product Comparison Interface" width="100%">
</div>

### Fake Deals Analysis

<div align="center">
  <img src="assets/screenshots/fake-deals.png" alt="Fake Deals Analysis Interface" width="100%">
</div>

### Analytics Dashboard

<div align="center">
  <img src="assets/screenshots/analytics-dashboard.png" alt="Analytics Dashboard" width="100%">
</div>

## Repository Structure

```text
NHA-5-020/
│
├── .github/
│   └── workflows/
│
├── assets/
│   ├── screenshots/
│   ├── deal-hunter-banner.png
│   └── deal-hunter-workflow.jpeg
│
├── gold_layer/
│
├── scrappers/
│   ├── amazon/
│   ├── dream/
│   ├── dubai/
│   └── noon/
│
├── silver_database/
│
├── transformation/
│
├── website/
│
└── README.md
```

## Future Enhancements

The following features are planned for future development:

- Flask backend and API integration.
- Price prediction capabilities.
- Automated price alerts.
- User authentication.
- Integration with additional marketplaces.
- Expansion into more product categories.

## Team

**DEPI — Digital Egypt Pioneers Initiative**

| Detail | Information |
|---|---|
| Track | Data Engineering |
| Team | Team 20 |
| Group | ALX5_AIS5_S1 |
| Instructor | Mohamed Hamed |

### Team Members

| Name | Role |
|---|---|
| Anas Ahmed | Data Engineer |
| Moustafa Taha | Data Engineer |
| Mazen Sabry | Data Engineer |
| Kareem Emara | Data Engineer |
| Ibrahiem Montaser | Data Engineer |

---

<div align="center">

  **Deal Hunter — Turning Marketplace Data into Better Decisions.**

  *Developed as part of the Digital Egypt Pioneers Initiative (DEPI).*

</div>
