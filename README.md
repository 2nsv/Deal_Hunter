
<div align="center">

<img src="assets/deal-hunter-banner.png" width="100%" alt="Deal Hunter">

# DEAL HUNTER

### Multi-Marketplace Product Intelligence & Price Comparison Platform

**Turning raw e-commerce data into structured product intelligence.**

<br>

[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Apache Spark](https://img.shields.io/badge/Apache_Spark-E25A1C?style=for-the-badge&logo=apachespark&logoColor=white)](https://spark.apache.org/)
[![Microsoft Azure](https://img.shields.io/badge/Microsoft_Azure-0078D4?style=for-the-badge&logo=microsoftazure&logoColor=white)](https://azure.microsoft.com/)
[![Databricks](https://img.shields.io/badge/Databricks-FF3621?style=for-the-badge&logo=databricks&logoColor=white)](https://www.databricks.com/)
[![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)](https://github.com/features/actions)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)

<br>

**Project Type:** End-to-End Data Engineering & Web Application  
**Domain:** E-commerce Intelligence | Price Comparison | Data Analytics  
**Data Sources:** Amazon Egypt · Noon · Dream 2000 · Dubai Phone

</div>

---

# 01. Project Overview

## What is Deal Hunter?

Deal Hunter is an end-to-end data engineering project that collects, processes, standardizes, and analyzes product data from multiple e-commerce marketplaces in Egypt.

The platform addresses a common problem in online shopping: product information and pricing are distributed across different stores, making it difficult for customers to identify competitive prices, evaluate discounts, and compare equivalent products.

Deal Hunter solves this problem by building a centralized data pipeline that transforms raw marketplace data into structured, application-ready datasets.

The resulting data powers a web application where users can search for products, compare prices between stores, explore price history, investigate potentially misleading promotions, and analyze marketplace performance.

### The project combines three major components:

| Component | Responsibility |
|---|---|
| **Data Collection** | Automated extraction of product information from multiple marketplaces. |
| **Data Engineering** | Cloud storage, data cleaning, standardization, transformation, and curated data preparation. |
| **Data Application** | Product discovery, price comparison, deal analysis, and interactive analytics. |

## Project Objectives

- Build an automated multi-source data collection pipeline.
- Centralize product information from different marketplaces.
- Standardize inconsistent product attributes and pricing information.
- Implement the Medallion Architecture using Azure Databricks.
- Prepare reliable and structured datasets for analytical and application use.
- Deliver meaningful price comparison and marketplace insights through a web interface.

---

# 02. Data Sources & Product Coverage

Deal Hunter currently integrates data from four Egyptian e-commerce marketplaces.

<div align="center">

| Marketplace | Platform |
|:---:|:---|
| **Amazon Egypt** | Amazon.eg |
| **Noon Egypt** | Noon.com |
| **Dream 2000** | Dream2000.com |
| **Dubai Phone** | DubaiPhone.com |

</div>

### Product Categories

The collection pipeline covers eight product categories:

| # | Category | Examples of Product Information |
|:---:|---|---|
| 01 | Mobile Phones | Brand, model, RAM, storage, processor, battery, cameras, display, warranty |
| 02 | Tablets | Brand, model, RAM, storage, processor, battery, cameras, display, warranty |
| 03 | Laptops | Processor, RAM, storage, GPU, operating system, display |
| 04 | Desktops | Processor, RAM, storage, GPU, operating system |
| 05 | Monitors | Display specifications, refresh rate, resolution |
| 06 | TVs | Display specifications, refresh rate, resolution |
| 07 | Wearables | Brand, model, color, and available product specifications |
| 08 | Smart Pens & Styli | Product identity, pricing, availability, and product details |

### Data Collected

The collection process captures product information such as:

- Product name and marketplace identifiers.
- Brand, model, and category information.
- Product URL and image URL.
- Original price and discounted price.
- Discount percentage and savings.
- Product availability.
- Seller information.
- Customer ratings and review counts.
- Product specifications and technical attributes.
- Scraping date and source marketplace.

The collected attributes may vary depending on the marketplace and product category.

---

# 03. System Architecture

## End-to-End Architecture

The solution is designed as a cloud-based data pipeline, connecting automated web scraping, cloud storage, distributed processing, curated datasets, and a consumer-facing web application.

<div align="center">

<img src="assets/deal-hunter-workflow.jpeg" width="100%" alt="Deal Hunter End-to-End Workflow">

**Figure 1 — Deal Hunter End-to-End Data Engineering Workflow**

</div>

### Architecture Breakdown

```mermaid
flowchart TB

    subgraph SOURCES["01 | DATA SOURCES"]
        A1["Amazon Egypt"]
        A2["Noon"]
        A3["Dream 2000"]
        A4["Dubai Phone"]
    end

    subgraph COLLECTION["02 | DATA COLLECTION"]
        B1["Python Scrapers"]
        B2["BeautifulSoup"]
        B3["Selenium"]
    end

    subgraph AUTOMATION["03 | ORCHESTRATION & INGESTION"]
        C1["GitHub Actions"]
        C2["Dataset Upload"]
    end

    subgraph CLOUD["04 | AZURE DATA PLATFORM"]
        D1[("Azure Data Lake Storage Gen2")]
        D2["Azure Databricks Jobs"]
        
        subgraph MEDALLION["MEDALLION ARCHITECTURE"]
            E1[("BRONZE<br/>Raw Data")]
            E2[("SILVER<br/>Cleaned & Standardized")]
            E3[("GOLD<br/>Curated Data")]
        end
    end

    subgraph CONSUMPTION["05 | DATA CONSUMPTION"]
        F1["Gold Data Export"]
        F2[("JSON Datasets")]
        F3["React Web Application"]
        F4["Product Comparison & Analytics"]
    end

    A1 --> B1
    A2 --> B1
    A3 --> B1
    A4 --> B1

    B1 --- B2
    B1 --- B3

    B1 --> C1
    C1 --> C2
    C2 --> D1

    D1 --> E1
    E1 --> D2
    D2 --> E2
    E2 --> E3

    E3 --> F1
    F1 --> F2
    F2 --> F3
    F3 --> F4

    classDef source fill:#172554,stroke:#60A5FA,color:#fff
    classDef collect fill:#164E63,stroke:#22D3EE,color:#fff
    classDef automation fill:#312E81,stroke:#818CF8,color:#fff
    classDef storage fill:#713F12,stroke:#FBBF24,color:#fff
    classDef bronze fill:#78350F,stroke:#F59E0B,color:#fff
    classDef silver fill:#374151,stroke:#CBD5E1,color:#fff
    classDef gold fill:#713F12,stroke:#FDE68A,color:#fff
    classDef app fill:#14532D,stroke:#4ADE80,color:#fff

    class A1,A2,A3,A4 source
    class B1,B2,B3 collect
    class C1,C2 automation
    class D1,D2 storage
    class E1 bronze
    class E2 silver
    class E3 gold
    class F1,F2,F3,F4 app
```

## Pipeline Execution Flow

### 1. Extraction

Python scrapers collect product data from the four supported marketplaces.

The collection layer uses:

- **BeautifulSoup:** HTML parsing and extraction of product information.
- **Selenium:** Browser automation and extraction from dynamically rendered pages.
- **Python:** Data collection logic and dataset preparation.

Each source produces structured datasets containing product information and marketplace-specific attributes.

### 2. Automated Ingestion

GitHub Actions is used to automate the execution of scraping workflows and the upload of generated datasets.

The collected files are transferred to Azure Data Lake Storage Gen2, where they become available for downstream processing.

### 3. Cloud Storage

Azure Data Lake Storage Gen2 acts as the centralized data lake.

The datasets are organized by marketplace, providing a structured storage location for raw and enriched source data.

### 4. Data Processing

Azure Databricks is used as the distributed processing environment.

Databricks Jobs automate the execution of the data processing workflows, while PySpark handles data transformation and preparation.

### 5. Data Serving

After transformation, curated Gold datasets are exported into JSON files.

These datasets are consumed by the React application to display product information, comparison results, and analytical insights.

---

# 04. Medallion Architecture

Deal Hunter implements the Medallion Architecture to separate raw ingestion, data refinement, and application-ready data.

```mermaid
flowchart TB

    A["Marketplace Source Data"]

    subgraph BRONZE["BRONZE LAYER"]
        B1["Raw Product Datasets"]
        B2["Source Separation"]
        B3["Original Source Attributes"]
        B1 --> B2 --> B3
    end

    subgraph SILVER["SILVER LAYER"]
        C1["Data Cleaning"]
        C2["Schema Standardization"]
        C3["Missing Value Handling"]
        C4["Attribute Extraction"]
        C5["Data Type & Format Normalization"]
        C1 --> C2 --> C3 --> C4 --> C5
    end

    subgraph GOLD["GOLD LAYER"]
        D1["Curated Product Data"]
        D2["Unified Product Information"]
        D3["Price & Availability Data"]
        D4["Analytics-Ready Data"]
        D1 --> D2 --> D3 --> D4
    end

    E["JSON Export"]
    F["Web Application"]

    A --> B1
    B3 --> C1
    C5 --> D1
    D4 --> E --> F

    style BRONZE fill:#78350F,stroke:#F59E0B,color:#fff
    style SILVER fill:#374151,stroke:#CBD5E1,color:#fff
    style GOLD fill:#713F12,stroke:#FDE68A,color:#fff
```

## Bronze Layer — Raw Data

**Purpose:** Preserve the collected source data before applying downstream transformations.

Responsibilities:

- Store datasets received from the different marketplaces.
- Maintain source-specific data organization.
- Keep the original product attributes available for processing.
- Provide the initial ingestion layer for the data pipeline.

**Storage:** Azure Data Lake Storage Gen2.

## Silver Layer — Cleaned & Standardized Data

**Purpose:** Convert inconsistent marketplace datasets into cleaner and more consistent structured data.

Main transformation activities:

- Handle missing and inconsistent values.
- Standardize column names and data formats.
- Normalize product prices and discount information.
- Process product names and marketplace identifiers.
- Extract technical specifications from available product attributes.
- Organize products into consistent category-based structures.
- Prepare cleaned datasets for downstream consumption.

### Category-Specific Specification Extraction

One of the main transformation challenges is that each marketplace represents product specifications differently.

Deal Hunter processes product attributes according to the relevant category.

| Category Group | Extracted Attributes |
|---|---|
| Mobile Phones & Tablets | RAM, storage, battery, cameras, processor, display, operating system, warranty |
| Laptops & Desktops | Processor, RAM, storage, GPU, operating system, display |
| Monitors & TVs | Refresh rate and relevant display information |
| Wearables | Available product-specific attributes |
| Smart Pens & Styli | Available product and identification attributes |

The objective is to transform inconsistent source descriptions into structured fields that can be used consistently by the application.

## Gold Layer — Curated Data

**Purpose:** Provide structured datasets optimized for application consumption and analytical use.

Responsibilities:

- Store curated product information.
- Prepare unified product attributes.
- Organize pricing and availability information.
- Provide structured datasets for comparison and analytics.
- Prepare data for export to the web application.

**Storage:** Databricks tables.

The Gold Layer acts as the serving layer between the data engineering pipeline and the application.

---

# 05. Data Consumption & Application Layer

The data engineering pipeline produces curated datasets that power the Deal Hunter website.

The current integration uses exported JSON datasets as the data interface between the processing environment and the React application.

```mermaid
flowchart LR

    A[("Gold Layer Tables")]
    B["Python Export Script"]
    C[("JSON Files")]
    D["React Frontend"]
    
    subgraph FEATURES["APPLICATION FEATURES"]
        E["Product Search"]
        F["Price Comparison"]
        G["Fake Deals Analysis"]
        H["Price History"]
        I["Analytics Dashboard"]
    end

    A --> B --> C --> D
    D --> E
    D --> F
    D --> G
    D --> H
    D --> I

    style A fill:#713F12,stroke:#FDE68A,color:#fff
    style B fill:#164E63,stroke:#22D3EE,color:#fff
    style C fill:#1E3A8A,stroke:#60A5FA,color:#fff
    style D fill:#14532D,stroke:#4ADE80,color:#fff
```

### Application Capabilities

| Feature | Description |
|---|---|
| Unified Product Search | Search across collected marketplace products. |
| Product Comparison | Compare product prices and information across stores. |
| Fake Deals Analysis | Evaluate advertised discounts against prices available across the collected marketplaces. |
| Daily Price History | Explore recorded product price changes over time. |
| Budget Filtering | Narrow product results based on a selected budget. |
| Hot Deals | Discover highly ranked competitive deals. |
| Availability Tracking | Identify products as In Stock, Out of Stock, or Low Stock. |
| Analytics Dashboard | Explore marketplace, pricing, availability, and brand insights. |

## Fake Deals Analysis

The Fake Deals feature focuses on evaluating promotional prices rather than relying only on the discount percentage advertised by a store.

It uses cross-marketplace price comparison to help identify promotions where the advertised deal may not represent a competitive market price.

This provides an additional layer of context for users evaluating product offers.

## Analytics Dashboard

The dashboard provides a consolidated view of marketplace performance.

### Key Analytical Views

| Analysis | Business Value |
|---|---|
| Store Price Win Rate | Shows how frequently a store offers the most competitive price. |
| In-Stock Reliability | Provides an overview of product availability across stores. |
| Average Discount by Store | Compares advertised discount levels between marketplaces. |
| Store Competitive Breakdown | Examines marketplace competitiveness. |
| Top Brands by Offer Volume | Highlights brands with the largest number of available offers. |
| Brand Pricing & Catalog Summary | Provides a pricing and catalog overview by brand. |

---

# 06. Application Screenshots

## Homepage

The main interface for product discovery and access to the platform's features.

<div align="center">
<img src="assets/screenshots/homepage.png" width="100%" alt="Deal Hunter Homepage">
</div>

## Product Comparison

Compare available product offers across different marketplaces.

<div align="center">
<img src="assets/screenshots/product-comparison.png" width="100%" alt="Product Comparison">
</div>

## Fake Deals Analysis

Explore promotional offers using cross-marketplace price comparisons.

<div align="center">
<img src="assets/screenshots/fake-deals.png" width="100%" alt="Fake Deals Analysis">
</div>

## Analytics Dashboard

Explore marketplace performance, pricing patterns, and catalog insights.

<div align="center">
<img src="assets/screenshots/analytics-dashboard.png" width="100%" alt="Analytics Dashboard">
</div>

---

# 07. Technology Stack

The project combines data engineering, cloud infrastructure, automation, and frontend development technologies.

<div align="center">

### Programming & Data Processing

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![SQL](https://img.shields.io/badge/SQL-4479A1?style=flat-square&logo=databricks&logoColor=white)
![Pandas](https://img.shields.io/badge/Pandas-150458?style=flat-square&logo=pandas&logoColor=white)
![Apache Spark](https://img.shields.io/badge/Apache_Spark-E25A1C?style=flat-square&logo=apachespark&logoColor=white)
![PySpark](https://img.shields.io/badge/PySpark-E25A1C?style=flat-square&logo=apachespark&logoColor=white)

### Web Scraping & Automation

![BeautifulSoup](https://img.shields.io/badge/BeautifulSoup-3776AB?style=flat-square)
![Selenium](https://img.shields.io/badge/Selenium-43B02A?style=flat-square&logo=selenium&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)

### Cloud & Data Platform

![Azure](https://img.shields.io/badge/Azure-0078D4?style=flat-square&logo=microsoftazure&logoColor=white)
![ADLS Gen2](https://img.shields.io/badge/Azure_Data_Lake_Storage-0078D4?style=flat-square&logo=microsoftazure&logoColor=white)
![Databricks](https://img.shields.io/badge/Databricks-FF3621?style=flat-square&logo=databricks&logoColor=white)
![Delta Lake](https://img.shields.io/badge/Delta_Lake-003366?style=flat-square)

### Frontend & Visualization

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-22B5BF?style=flat-square)

</div>

---

# 08. Repository Structure

```text
NHA-5-020/
│
├── .github/
│   └── workflows/
│       └── deploy-website.yml
│
├── assets/
│   ├── screenshots/
│   │   ├── homepage.png
│   │   ├── product-comparison.png
│   │   ├── fake-deals.png
│   │   └── analytics-dashboard.png
│   │
│   ├── deal-hunter-banner.png
│   └── deal-hunter-workflow.jpeg
│
├── gold_layer/
│   ├── create_dealhunter_gold_db.sql
│   └── export_gold_to_json.py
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

---

# 09. Automation & Deployment

Automation is an important part of the project, reducing the need for manual execution of recurring workflows.

### GitHub Actions

Used for automated workflow execution, dataset handling, and website deployment.

### Azure Databricks Jobs

Used to automate the execution of data processing workflows in the Databricks environment.

### Gold Data Export

A Python export script prepares curated Gold Layer data as JSON datasets for application consumption.

### Website Deployment

The website deployment workflow is maintained in:

` .github/workflows/deploy-website.yml `

This separates application deployment from the data processing responsibilities of the Databricks environment.

---

# 10. Future Roadmap

The following enhancements are planned to extend the platform's capabilities:

| Planned Feature | Objective |
|---|---|
| Flask Backend & REST API | Introduce a dedicated backend layer for application data access. |
| Price Prediction | Explore future product price trends using historical data. |
| Price Alerts | Notify users about relevant price changes. |
| User Authentication | Introduce user accounts and personalized access. |
| Additional Marketplaces | Expand marketplace coverage. |
| More Product Categories | Increase the range of supported products. |

---

# 11. Project Team

<div align="center">

### Digital Egypt Pioneers Initiative (DEPI)

**Data Engineering Track · Team 20 · Group ALX5_AIS5_S1**

**Instructor:** Mohamed Hamed

</div>

| Team Member | Role |
|---|---|
| Anas Ahmed | Data Engineer |
| Moustafa Taha | Data Engineer |
| Mazen Sabry | Data Engineer |
| Kareem Emara | Data Engineer |
| Ibrahiem Montaser | Data Engineer |

---

<div align="center">

## DEAL HUNTER

**From Marketplace Data to Meaningful Product Intelligence.**

Built as part of the Digital Egypt Pioneers Initiative.

</div>
