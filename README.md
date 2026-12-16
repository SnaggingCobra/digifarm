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

###  Login

A page from where users can both log in and sign up with a language switcher so we can change language in start English or Nepali

![DigiFarm home page](public/landingpage.png)

# Features 


### 1. Dashboard

main dashboard where you can navigate to diffrent pages and dashboard contain a small description and analytics of your farm in dashboard we have a weather a 7-day local weather forecast are shown and inside calender you can see task of that date too

![DigiFarm dashboard](public/Dashboard.png)

### 2. Crops

In this page you can add crops for your farm 
we have some preset crops here in this page you can add a crop update its status and add a expected harvest date and planting date

![Crops page](public/Crops.png)

### 3. Expenses

Here in this page you can add your expenses . in here we have category them in diffrent things like seeds ,fertiliker, pesticides  etc . All Expenses are being recorded and you can view history also 

![Expenses page](public/Expense.png)

### 4. Harvests & Sales

We can record or harvest of crops and also record sales of that crop and every thing will be automatically calculated and saved in dtabase. Customers and unit prices can then be specified for sales made to certain markets. Remaining farm stock is automatically determined by taking away sales from harvests.

![Harvests and sales page](public/Harvest.png)

### 5. Inventory 

This Sections include stock of Seeds, Fertilisers, Pesticides, Tools and Other. Stock can be changed through buying, using and manual. everything is proparly managed in Supabase database functions  inventory levels are continually accurate and prevent negative values. 

Non-perishable items such as mini-tillers and tractors can be listed as assects. Users can input when and for how much each was purchased.

![Supplies and equipment page](public/Inventory.png)

### 6. Analytics

A Overall management and finance system of your farm 
A graph compares farm monthly income and spending. Additional insights are provided on profit/loss and spending by category.

![Reports page](public/Analytics.png)

### 7. Farm Notebook

A basic farm notebook that is digital . Tasks  have dates and can be ranked as Low, Medium or High priority. Tasks can also be labelled as completed. task are shown as date in the dashboard calender

![Farm tasks page](public/Notebook.png)

### 8. DigiFarm AI

An digital farm assistance  for farmers. This uses the Google Gemini @google/genai AI service. Users can ask about, for example, crop disease, home-composting, ideal irrigation times and optimum planting times for Nepal. digi ai is tuned suvh that it will answer only farm releated question so noone can missuse the ai

![Farm help page](public/ai.png)

# Settings

here you can update your profie switch language edit your farm information . 

###Data Backup & Factory Reset

Whole data farm can be downloaded in json. you can Factory reset your digifarm account  farm data can be deleted by typing `DELETE`. User and settings data isn't deleted but editable

## Technologies

- Front-end: Next.js 16, React 19
- Languages: TypeScript, Tailwind CSS v4
- Back-end: Supabase authentication and Postgres with  Row Level Security (RLS)
- Weather: Open-Meteo 7-day local weather API
- AI Bot: Google's GenAI SDK (`@google/genai`) — `/api/farm-assistant`

### AI Usage
