# For Reviewers
for review process you can create your ow account through the /register page yoou will recieve a email for verification or use 

*new fresh test Account*
email: test@gmail.com
password: 12345678

*prefilled account*
email: newacor@gmail.com
password: 123456789


# DigiFarm

![DigiFarm Logo](public/logo.png)

## Overview

DigiFarm is a software solution for farmers in Nepal. Previously, farmers had to store data in multiple sources. Using DigiFarm means this is now all in one place and users can switch between English and/or Nepali.

### 1. Login and Language

A page from which users can both log in and sign up. A language switcher can also be used to switch between English and Nepali. Pages: `/`, `/login`, `/signup`, `/register` 

Screenshot: `docs/screenshots/home.png`

### 2. Dashboard

After logging in a dashboard is displayed. A user is greeted by their name along with their farm's location. Details such as upcoming farm work and crops, plus a 7-day local weather forecast are shown. Statistics include: Number of Crops, Farm Area, Total Spending, Income and Monthly Spending. Most recent spending and crops are then also shown, again side-by-side.

Screenshot: `docs/screenshots/dashboard.png`

### 3. Crops

For each of the farm's crops, users can specify the crop name (such as Srijana Hybrid tomatoes or Sabitri rice) and area. The date on which it was planted and expected harvest date can also be added. Each crop can then be labelled as: To Do, In Growth, Ready for Harvest and Harvested.

Screenshot: `docs/screenshots/crops.png`

### 4. Expenses

Expenses incurred on a farm can be input in 12 categories: Seeds, Fertiliser, Pesticides, Labour, Irrigation, Equipment, Transport, Land Preparation, Animal Food, Electricity, Fuel and Other. Filters can be applied to show expenses for specific crops and/or category(ies).

Screenshot: `docs/screenshots/expenses.png`

### 5. Harvests & Sales

Quantities (for example in kg and/or quintal) of a farm's harvest can be input. Customers and unit prices can then be specified for sales made to certain markets. Remaining farm stock is automatically determined by taking away sales from harvests.

Screenshot: `docs/screenshots/harvests.png`

### 6. Inventory & Assets

**Inventory**

Sections include: Seeds, Fertilisers, Pesticides, Tools and Other. Stock can be changed through buying, using and manual amendment. Supabase database functions guarantee that inventory levels are continually accurate and prevent negative values. Users are notified when an inventory item's stock hits, or drops under, a designated re-order point.

**Assets**

Non-perishable items such as mini-tillers and tractors can be listed here. Users can input when and for how much each was purchased.

Screenshot: `docs/screenshots/inventory.png`

### 7. Analytics

A graph compares farm monthly income and spending. Additional insights are provided on profit/loss and spending by category.

Screenshot: `docs/screenshots/analytics.png`

### 8. Farm Notebook

A basic task-list for a farm. Tasks can have due dates and can be ranked as Low, Medium or High priority. Tasks can also be labelled as completed. As with crops, tasks can be filtered by crop.

Screenshot: `docs/screenshots/notebook.png`

### 9. DigiFarm AI

An English and/or Nepali speaking ‘bot’ for farms. This uses the Google Gemini (`@google/genai`) AI service. Users can ask about, for example, crop disease, home-composting, ideal irrigation times and optimum planting times for Nepal. There is also the option to pick from pre-defined questions.

Screenshot: `docs/screenshots/ai-assistant.png`

### 10. Settings

**Language Switcher**

A tool to swiftly change between English and Nepali in the dashboard. User and metadata is saved in Supabase. An appropriate cookie is also created.

**User Settings**

Users can amend personal information (such as name and phone number) and farm data (for example farm name, location, area and units (`ropani`, `aana`, `bigha`, `kattha`, `dhur`, `hectare` and/or `acre`)).

**Data Backup & Factory Reset**

Full farm data can be exported in JSON. Alternatively, all farm data can be deleted by typing `DELETE`. User and settings data is however preserved.

Screenshot: `docs/screenshots/settings.png`

## Software

- **Front-end**: Next.js 16 (App Router), React 19
- **Languages**: TypeScript, Tailwind CSS v4
- **Back-end**: Supabase authentication and Postgres (including Row Level Security (RLS))
- **Weather**: 7-day local weather API (Open-Meteo) — `/api/weather`
- **AI Bot**: Google's GenAI SDK (`@google/genai`) — `/api/farm-assistant`

