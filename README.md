# 🏹 Deal Hunter

<p align="center">
  <img src="assets/deal-hunter-banner.png" alt="Deal Hunter — Find Better Deals, Make Smarter Decisions" width="100%"/>
</p>

<p align="center">
  <strong>Discover. Compare. Verify. Save.</strong>
  <br/>
  A Data-Driven Product Intelligence & Price Comparison Platform
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Project-Deal%20Hunter-7C3AED?style=for-the-badge" alt="Project"/>
  <img src="https://img.shields.io/badge/Domain-Data%20Engineering-0EA5E9?style=for-the-badge&logo=databricks&logoColor=white" alt="Data Engineering"/>
  <img src="https://img.shields.io/badge/Cloud-Microsoft%20Azure-0078D4?style=for-the-badge&logo=microsoftazure&logoColor=white" alt="Azure"/>
  <img src="https://img.shields.io/badge/Status-MVP%20Prototype-22C55E?style=for-the-badge" alt="Status"/>
</p>

<p align="center">
  <a href="#-overview">Overview</a> •
  <a href="#-key-features">Features</a> •
  <a href="#-system-architecture">Architecture</a> •
  <a href="#-technology-stack">Tech Stack</a> •
  <a href="#-data-engineering-pipeline">Data Pipeline</a> •
  <a href="#-team">Team</a>
</p>

---

## 📌 Overview

**Deal Hunter** is a multi-marketplace product intelligence and price comparison platform designed to make online shopping smarter, easier, and more transparent.

Online shoppers often need to visit several e-commerce websites to compare prices, check product availability, evaluate ratings, and determine whether a promoted discount is genuinely competitive.

Deal Hunter addresses this challenge by collecting product information from multiple Egyptian marketplaces, organizing comparable product listings, and presenting them through one centralized platform.

Instead of manually searching across different stores, users can explore products, compare prices, evaluate available offers, analyze market prices, and find products that match their budgets.

> **Our mission:** Turn scattered marketplace data into reliable product insights that help people make smarter purchasing decisions.

## 🎯 The Problem We're Solving

Online shopping can be frustrating when product information and prices are distributed across multiple platforms.

Some of the most common challenges include:

- **Scattered Product Information:** Customers have to browse multiple marketplaces to find the same product.
- **Difficult Price Comparison:** Comparing prices, ratings, and availability manually takes time and effort.
- **Misleading Promotions:** A product advertised with a large discount may still be cheaper at another store.
- **Budget Constraints:** Finding the best available product within a specific budget is not always straightforward.
- **Limited Market Visibility:** Shoppers lack a centralized view of competing offers across different stores.

### 💡 Our Solution

Deal Hunter brings product listings from multiple marketplaces into one unified experience.

It enables users to:

- Search and browse products across supported marketplaces.
- Compare prices for the same product across different stores.
- Explore ratings and review counts.
- Evaluate promotional offers using current market-price comparisons.
- Filter products according to budget and specifications.
- Track daily product price changes.
- Explore attractive offers and marketplace analytics.

---

## 🏪 Supported Marketplaces

Deal Hunter currently collects product information from four Egyptian e-commerce marketplaces.

<p align="center">
  <img src="https://img.shields.io/badge/Amazon%20Egypt-232F3E?style=for-the-badge&logo=amazon&logoColor=white" alt="Amazon Egypt"/>
  <img src="https://img.shields.io/badge/Noon-FEEE00?style=for-the-badge&logo=noon&logoColor=black" alt="Noon"/>
  <img src="https://img.shields.io/badge/Dream%202000-2563EB?style=for-the-badge" alt="Dream 2000"/>
  <img src="https://img.shields.io/badge/Dubai%20Phone-16A34A?style=for-the-badge" alt="Dubai Phone"/>
</p>

| Marketplace | Data Collection |
|---|---|
| Amazon Egypt | Product listings and marketplace information |
| Noon Egypt | Product listings and marketplace information |
| Dream 2000 | Product listings and marketplace information |
| Dubai Phone | Product listings and marketplace information |

*Marketplace coverage and available product information may vary.*

## 🛍️ Product Categories

Deal Hunter currently covers **8 electronics-related product categories**.

<table>
  <tr>
    <td align="center">📱<br/><strong>Mobile Phones</strong></td>
    <td align="center">📲<br/><strong>Tablets</strong></td>
    <td align="center">💻<br/><strong>Laptops</strong></td>
    <td align="center">🖥️<br/><strong>Desktops</strong></td>
  </tr>
  <tr>
    <td align="center">🖥️<br/><strong>Monitors</strong></td>
    <td align="center">📺<br/><strong>TVs</strong></td>
    <td align="center">⌚<br/><strong>Wearables</strong></td>
    <td align="center">✏️<br/><strong>Smart Pens / Styli</strong></td>
  </tr>
</table>

The platform is designed to support additional marketplaces and product categories in future releases.

---

## ✨ Key Features

### 1. 🔎 Unified Product Search

Search across supported product categories from a centralized interface.

Users can explore available products without switching between multiple marketplace websites.

### 2. ⚖️ Cross-Marketplace Price Comparison

Compare listings of the same product across different stores.

The platform organizes comparable listings under a unified product view, helping users identify the best available price among supported marketplaces.

**Example:**

A shopper searching for an iPhone can explore its available listings from Amazon Egypt, Noon, Dream 2000, and Dubai Phone in one place.

### 3. 🚨 Fake Deals Analysis

A dedicated section evaluates promotional offers using current market-price comparisons.

A store may advertise a significant discount, while another marketplace offers the same product at a lower price.

Deal Hunter helps expose these potentially misleading promotions by comparing available market offers instead of relying solely on the advertised discount percentage.

### 4. 💰 Budget-Based Product Filtering

Users can define a budget and select their preferred product specifications.

The platform filters available products according to their selected criteria.

Users can also browse the best available deals within their budget without selecting additional specifications.

### 5. 📈 Price History

Track daily product price changes using collected historical price records.

This feature provides a view of how product prices change over time, helping users understand price movements and compare current prices with previous observations.

### 6. 🔥 Top Ranked Hot Deals

The homepage highlights attractive offers through a dedicated Hot Deals section.

This gives users a convenient starting point for discovering interesting products and competitive prices.

### 7. ⭐ Ratings & Reviews

Explore available product ratings and review counts to gain additional context when comparing marketplace listings.

### 8. 📦 Product Availability

Display collected availability information, including:

- In Stock
- Out of Stock
- Low Stock

Where provided by the marketplace, low-stock information can help shoppers understand product availability before making a purchase.

### 9. 📊 Analytics Dashboard

Deal Hunter includes an analytics section that provides insights into marketplace competition, pricing, and catalog coverage.

| Dashboard Metric | Description |
|---|---|
| Store Price Win Rate | Compares stores based on competitive pricing |
| In-Stock Reliability | Provides an availability-related store metric |
| Average Discount by Store | Compares advertised discounts across stores |
| Store Competitive Breakdown | Provides a comparative view of marketplace competitiveness |
| Top Brands by Offer Volume | Highlights brands with significant listing coverage |
| Brand Pricing & Catalog Summary | Summarizes brand-related catalog and pricing information |

---

## 🏗️ System Architecture

Deal Hunter combines automated data collection, cloud storage, distributed processing, and a web application into one data-driven workflow.

### Architecture Overview

```mermaid
flowchart TD
    A["Amazon Egypt"]
    B["Noon Egypt"]
    C["Dream 2000"]
    D["Dubai Phone"]

    E["Python Web Scrapers<br/>BeautifulSoup + Selenium"]
    F["GitHub Actions<br/>Collection Automation"]
    G["Azure Data Lake Storage<br/>Raw Data"]
    H["Azure Databricks Jobs"]

    I["BRONZE LAYER<br/>Raw Data"]
    J["SILVER LAYER<br/>Cleaned & Standardized Data"]
    K["GOLD LAYER<br/>Curated Data Tables"]

    L["Flask Backend / API"]
    M["React Frontend"]
    N["Deal Hunter Web Platform"]

    A --> E
    B --> E
    C --> E
    D --> E

    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> L
    L --> M
    M --> N
```

### Technology Responsibilities

| Component | Responsibility |
|---|---|
| Python Scrapers | Collect marketplace product information |
| GitHub Actions | Automate scraper execution and data uploads |
| Azure Data Lake Storage | Store collected raw datasets |
| Azure Databricks Jobs | Schedule and execute data processing workflows |
| Apache Spark / PySpark | Process and transform product datasets |
| Medallion Architecture | Organize data into Bronze, Silver, and Gold layers |
| Flask | Provide the backend layer between Gold data and the frontend |
| React | Build the user-facing web application |

---

## 🔄 Data Engineering Pipeline

The data engineering workflow is one of the core components of Deal Hunter.

We use the **Medallion Architecture** to organize data processing into three layers.

### 1. 🥉 Bronze Layer — Raw Data

The Bronze Layer stores the collected marketplace data in its original form.

- Receives raw datasets from Azure Data Lake Storage.
- Preserves the collected source information.
- Organizes data according to its marketplace source.
- Provides the initial input for downstream transformations.

### 2. 🥈 Silver Layer — Data Cleaning & Standardization

The Silver Layer transforms raw marketplace datasets into cleaner and more consistent data.

Typical processing activities include:

- Handling missing and inconsistent values.
- Cleaning product attributes.
- Standardizing product information across sources.
- Transforming marketplace-specific structures.
- Preparing product records for unified comparison.

### 3. 🥇 Gold Layer — Curated Data

The Gold Layer contains curated, application-ready data tables.

- Stores processed product information.
- Supports product comparison and filtering.
- Provides structured data for analytics.
- Serves as the data source for the Flask backend.

The processed Gold data is stored in Databricks tables.

### Automation Workflow

Two automation components have separate responsibilities:

**GitHub Actions**

- Executes the Python scraping workflows.
- Collects marketplace data.
- Uploads collected files to Azure Data Lake Storage.

**Azure Databricks Jobs**

- Automates Databricks processing workflows.
- Executes transformation notebooks.
- Maintains the Bronze → Silver → Gold processing flow.

This separation allows data collection and data transformation to operate as distinct stages of the pipeline.

---

## 🧰 Technology Stack

<p align="center">
  <img src="https://skillicons.dev/icons?i=python,azure,githubactions,flask,react,typescript,vite,tailwind,git&perline=5" alt="Technology Stack"/>
</p>

### Data Collection & Processing

| Technology | Usage |
|---|---|
| Python | Scraping and data processing |
| BeautifulSoup | HTML parsing and web scraping |
| Selenium | Browser automation and dynamic page scraping |
| Pandas | Data manipulation and preprocessing |
| SQL | Data querying and transformations |
| Apache Spark | Distributed data processing |
| PySpark | Spark-based data transformations |

### Cloud & Data Engineering

| Technology | Usage |
|---|---|
| Microsoft Azure | Cloud platform |
| Azure Data Lake Storage | Cloud data storage |
| Azure Databricks | Data processing environment |
| Databricks Jobs | Processing workflow automation |
| Delta Tables | Structured storage for processed data |
| Medallion Architecture | Bronze, Silver, and Gold data organization |
| GitHub Actions | Scraper execution and upload automation |

### Backend & Frontend

| Technology | Usage |
|---|---|
| Flask | Backend API layer |
| React | Frontend application |
| TypeScript | Frontend development |
| Vite | Frontend development tooling |
| Tailwind CSS | UI styling |
| React Router | Client-side navigation |
| Recharts | Data visualization |
| Lucide Icons | Interface icons |

---

## 🖥️ Application Interface

Add actual project screenshots to `assets/screenshots/` and update the image paths below.

### Homepage

<p align="center">
  <img src="assets/screenshots/homepage.png" alt="Deal Hunter Homepage" width="95%"/>
  <br/>
  <em>Centralized product discovery and featured deals.</em>
</p>

### Product Comparison

<p align="center">
  <img src="assets/screenshots/product-comparison.png" alt="Product Comparison" width="95%"/>
  <br/>
  <em>Compare available product listings and prices across marketplaces.</em>
</p>

### Fake Deals Analysis

<p align="center">
  <img src="assets/screenshots/fake-deals.png" alt="Fake Deals Analysis" width="95%"/>
  <br/>
  <em>Evaluate promotional offers using current marketplace prices.</em>
</p>

### Analytics Dashboard

<p align="center">
  <img src="assets/screenshots/analytics-dashboard.png" alt="Analytics Dashboard" width="95%"/>
  <br/>
  <em>Explore marketplace pricing and catalog insights.</em>
</p>

### Budget Filtering

<p align="center">
  <img src="assets/screenshots/budget-filtering.png" alt="Budget Filtering" width="95%"/>
  <br/>
  <em>Discover products that match a selected budget and specifications.</em>
</p>

---

## 📁 Repository Structure

The repository may contain separate components for data collection, processing, backend, and frontend.

```text
Deal-Hunter/
│
├── scraping/
│   ├── amazon/
│   ├── noon/
│   ├── dream2000/
│   └── dubai_phone/
│
├── databricks/
│   ├── bronze/
│   ├── silver/
│   └── gold/
│
├── backend/
│   └── flask_api/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── assets/
│   ├── deal-hunter-banner.png
│   ├── deal-hunter-architecture.png
│   └── screenshots/
│
├── .github/
│   └── workflows/
│
└── README.md
```

*This is a logical overview, not a claim about the exact current repository folder structure. Adjust it to match the actual files in the repository.*

---

## 🚀 Getting Started

Deal Hunter consists of multiple components. The exact execution steps depend on the configuration of the deployed repository.

### Prerequisites

- Python 3.x
- Node.js and npm
- Git
- Access to the configured Azure resources
- Azure Databricks workspace access for data processing

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd <YOUR_REPOSITORY_FOLDER>
```

### 2. Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

Vite will start the local development server. Open the URL printed in the terminal.

### 3. Backend Setup

Navigate to the Flask backend directory:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows:

```bash
venv\Scripts\activate
```

Install the backend dependencies using the project's dependency file:

```bash
pip install -r requirements.txt
```

Configure the required environment variables and Azure connection settings before starting the backend.

*Use the actual Flask entry point and environment configuration defined in the repository.*

### 4. Data Pipeline

The data engineering workflow requires the configured cloud environment:

1. Configure the scraper environment and marketplace access.
2. Configure GitHub Actions secrets and Azure upload permissions.
3. Execute the collection workflows.
4. Verify that collected datasets are uploaded to Azure Data Lake Storage.
5. Configure the Databricks workspace and required data access.
6. Run the Databricks Jobs workflows.
7. Verify the Bronze, Silver, and Gold outputs.
8. Connect the Flask backend to the curated Gold data.

**Important:** Azure credentials, access keys, connection strings, and other secrets must be stored securely. Never commit credentials to the repository.

---

## 🔮 Future Roadmap

Deal Hunter is an evolving project. Planned enhancements include:

- [ ] **Price Prediction:** Analyze historical price movements to estimate potential future prices and help users decide whether to buy now or wait.
- [ ] **Price Alerts:** Notify users when a product reaches a target price or experiences a meaningful price change.
- [ ] **User Authentication:** Introduce sign-up, login, and user account functionality.
- [ ] **Expanded Marketplace Coverage:** Integrate additional e-commerce platforms.
- [ ] **Broader Product Coverage:** Expand beyond electronics into additional product categories.

---

## 🔐 Data & Security

- Marketplace data is collected through automated scraping workflows.
- Azure is used for cloud storage and data processing.
- Sensitive credentials should be managed through secure environment variables and GitHub Actions secrets.
- The project should respect applicable website terms, access restrictions, and relevant data usage requirements.

---

## 👥 Team

<p align="center">
  <strong>DEPI — Digital Egypt Pioneers Initiative</strong>
  <br/>
  Data Engineering Track
  <br/>
  <strong>Team 20 | Group: ALX5_AIS5_S1</strong>
</p>

We are a team of five Data Engineers collaborating to design and build a data-driven product intelligence platform.

| Team Member | Role |
|---|---|
| **Anas Ahmed** | Data Engineer |
| **Moustafa Taha** | Data Engineer |
| **Mazen Sabry** | Data Engineer |
| **Kareem Emara** | Data Engineer |
| **Ibrahiem Montaser** | Data Engineer |

**Instructor:** Mohamed Hamed

---

## 🌍 Project Impact

Deal Hunter aims to make online shopping more transparent and efficient.

| Impact | Value |
|---|---|
| 💰 Cost Savings | Helps users discover competitive prices |
| 🔍 Deal Transparency | Highlights potentially misleading promotions |
| 🧠 Smarter Decisions | Makes product and marketplace information easier to compare |
| ⏱️ Time Efficiency | Reduces manual searching across multiple stores |

---

## 📌 Project Status

<p align="center">
  <img src="https://img.shields.io/badge/Development-MVP%20Prototype-22C55E?style=for-the-badge" alt="MVP"/>
  <img src="https://img.shields.io/badge/Data%20Pipeline-Implemented-0EA5E9?style=for-the-badge" alt="Pipeline"/>
  <img src="https://img.shields.io/badge/Future%20Enhancements-In%20Progress-F59E0B?style=for-the-badge" alt="Future Enhancements"/>
</p>

Deal Hunter has an implemented data collection and processing workflow and a published web application prototype.

The Flask backend integration and deployment workflow are part of the planned application-serving setup. Features listed in the Future Roadmap are not presented as currently implemented.

---

## 🤝 Contributing

We welcome ideas and suggestions that can improve the platform.

If you would like to contribute:

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Open a Pull Request describing your contribution.

---

## 📜 License

A license has not yet been specified for this project.

---

<p align="center">
  <img src="assets/deal-hunter-banner.png" alt="Deal Hunter" width="65%"/>
  <br/>
  <strong>Find Better Deals. Make Smarter Decisions.</strong>
  <br/><br/>
  Built with dedication by Team 20 — DEPI Data Engineering Track.
</p>
