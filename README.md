# For Reviewers
for review process you can create your ow account through the /register page yoou will recieve a email for verification or use 

*new fresh test Account*
email: test@gmail.com
password: 12345678

*prefilled account*
email: newacor@gmail.com
password: 987654321


# DigiFarm

![DigiFarm Logo](public/logo.png)

## Overview

DigiFarm is a web-based farm management System I call it DFMS ( digital farm management system) . Digifarm  helps farmers to manage and monitor their agricultural activities digitally. It brings diffrent essential farming tools together and increase farmer productivity . digifarm is made for farmers across world to manage their farms
as I'm from nepal so I have also implemented the whole app in nepali so nepali farmers could also use it


# Features 

### 1. Login

A page from where users can both log in and sign up with a language switcher so we can change language in start English or Nepali

![DigiFarm home page](public/landingpage.png)

### 2. Dashboard

main dashboard where you can navigate to diffrent pages and dashboard contain a small description and analytics of your farm in dashboard we have a weather a 7-day local weather forecast are shown and inside calender you can see task of that date too

![DigiFarm dashboard](public/Dashboard.png)

### 3. Crops

In this page you can add crops for your farm 
we have some preset crops here in this page you can add a crop update its status and add a expected harvest date 

![Crops page](public/Crops.png)

### 4. Expenses

Expenses incurred on a farm can be input in 12 categories: Seeds, Fertiliser, Pesticides, Labour, Irrigation, Equipment, Transport, Land Preparation, Animal Food, Electricity, Fuel and Other. Filters can be applied to show expenses for specific crops and/or category(ies).

![Expenses page](public/Expense.png)

### 5. Harvests & Sales

Quantities (for example in kg and/or quintal) of a farm's harvest can be input. Customers and unit prices can then be specified for sales made to certain markets. Remaining farm stock is automatically determined by taking away sales from harvests.

![Harvests and sales page](public/Harvest.png)

### 6. Inventory & Assets

**Inventory**

Sections include: Seeds, Fertilisers, Pesticides, Tools and Other. Stock can be changed through buying, using and manual amendment. Supabase database functions guarantee that inventory levels are continually accurate and prevent negative values. Users are notified when an inventory item's stock hits, or drops under, a designated re-order point.

**Assets**

Non-perishable items such as mini-tillers and tractors can be listed here. Users can input when and for how much each was purchased.

![Supplies and equipment page](public/Inventory.png)

### 7. Analytics

A graph compares farm monthly income and spending. Additional insights are provided on profit/loss and spending by category.

![Reports page](public/Analytics.png)

### 8. Farm Notebook

A basic task-list for a farm. Tasks can have due dates and can be ranked as Low, Medium or High priority. Tasks can also be labelled as completed. As with crops, tasks can be filtered by crop.

![Farm tasks page](public/Notebook.png)

### 9. DigiFarm AI

An English and/or Nepali speaking ‘bot’ for farms. This uses the Google Gemini (`@google/genai`) AI service. Users can ask about, for example, crop disease, home-composting, ideal irrigation times and optimum planting times for Nepal. There is also the option to pick from pre-defined questions.

![Farm help page](public/ai.png)

### 10. Settings

**Language Switcher**

A tool to swiftly change between English and Nepali in the dashboard. User and metadata is saved in Supabase. An appropriate cookie is also created.

**User Settings**

Users can amend personal information (such as name and phone number) and farm data (for example farm name, location, area and units (`ropani`, `aana`, `bigha`, `kattha`, `dhur`, `hectare` and/or `acre`)).

**Data Backup & Factory Reset**

Whole data farm can be downloaded in json. you can Factory reset your digifarm account  farm data can be deleted by typing `DELETE`. User and settings data isn't deleted but editable

## Technologies

- Front-end: Next.js 16, React 19
- Languages: TypeScript, Tailwind CSS v4
- Back-end: Supabase authentication and Postgres with  Row Level Security (RLS)
- Weather: Open-Meteo 7-day local weather API
- AI Bot: Google's GenAI SDK (`@google/genai`) — `/api/farm-assistant`

