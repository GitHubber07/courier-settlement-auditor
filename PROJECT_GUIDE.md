# CleverBooks: Courier Settlement Reconciliation Engine
**Complete Project Walkthrough & Business Guide**

---

## 1. The Real-World Problem We Are Solving

If you run an e-commerce website (like "CleverBooks"), you rely on third-party shipping couriers (like FedEx, BlueDart, or UPS) to deliver your packages. Many customers use **Cash on Delivery (COD)**, meaning the courier collects the money from the customer and later deposits it into your bank account.

**The Problem:**
Couriers send huge end-of-month Excel spreadsheets (called **Settlement Reports**) listing tens of thousands of deliveries. These reports contain:
- How much money they collected from the customer.
- How much they deducted for shipping fees.
- How much they deducted because the package weighed more than you said it did.
- How much they deducted because a package was "Returned to Origin" (RTO).

Frequently, couriers make **mistakes** that cost merchants huge amounts of money:
- **Mistake A:** You sold a book for ₹500, but the courier only gives you ₹400.
- **Mistake B:** You shipped a 1kg book, but the courier claims it weighed 3kg and overcharges you shipping.
- **Mistake C:** The courier claims the customer rejected the package and charges you a "Return to Origin" (RTO) fee, but your internal system knows the package was successfully delivered to the customer!

Manually checking 10,000 rows in an Excel file to find these mistakes is impossible.

---

## 2. What Can You Do In This Application?

This project is an **Automated Reconciliation Engine**, equipped with a full UI so you can test and prove the business logic works perfectly. 

Here is exactly what you can do in this project right now:
1. **Upload Mock Settlement Reports**: You can upload CSV spreadsheets containing data mimicking real courier bills.
2. **Trigger Automated Audits**: You can manually trigger backend background processes (Jobs) that parse thousands of these CSV rows and meticulously check them against internal database logic.
3. **Visualize the Damages**: You can view beautiful data tables breaking down exactly which packages were overcharged, including exact Rupee values of the discrepancies.
4. **Monitor Automated Alerts**: You can view a live log of webhook alerts fighting to reach mock destination servers to notify external systems the moment an overcharge is found, complete with success/retry queues.

---

## 3. How The "Reconciliation Rules" Work
When you click **Run Manual Job** in the dashboard, the backend triggers `services/reconciliation.js`. It compares the **Settlement File** against the **Internal Order Database** using 3 strict rules:

1. **COD Short-remittance (Rule 1)**  
   *Logic:* It checks if the courier gave you less Cash-on-Delivery money than they were supposed to. It allows for a tiny tolerance (2% or ₹10) for banking fees, but flags anything higher as a `COD_SHORTAGE`.
2. **Weight Dispute (Rule 2)**  
   *Logic:* It compares the "Declared Weight" (what you said the package weighed) against the "Charged Weight" (what the courier billed you for). If the courier billed you for >10% more weight, it flags a `WEIGHT_DISPUTE`.
3. **Phantom RTO Charge (Rule 3)**  
   *Logic:* If the courier charged you an RTO (Return) penalty fee, the engine checks your internal database. If your database says the order was `DELIVERED`, it flags a `PHANTOM_RTO` because you shouldn't be charged a return fee for a delivered item!

---

## 4. Technical Component Breakdown

Here is what exactly is doing the heavy lifting under the hood:

### 🖥️ The Frontend (Vite + React + Tailwind CSS)
This is the beautiful user interface you see in the browser. 
- **Dashboard (`/`)**: Shows your big-picture numbers. Provides a Drag-and-Drop zone for you to upload the CSV files.
- **Settlements Page (`/settlements`)**: A massive table showing every single parsed record from the CSV. Allows you to click into them to see the exact discrepancies flagged by the engine.
- **Jobs Page (`/jobs`)**: Because processing data is heavy, it runs in "Jobs". This page shows you the history of past reconciliation jobs and allows you to manually trigger a new one.
- **Notifications Page (`/notifications`)**: A log showing you the status of the alerts that were sent out to the mock merchant servers.

### ⚙️ The Backend (Node.js + Express)
This is the invisible server running on port 5000. It provides API endpoints for the frontend to fetch data. It handles the CSV parsing when you upload a file, and houses the heavy mathematical logic inside `reconciliation.js`.

### 🗄️ The Database (MongoDB)
Stores four types of data safely:
1. `Orders`: Your internal, trusted company data.
2. `Settlements`: The untrusted data uploaded from the courier CSV.
3. `Jobs`: The history of the engine running.
4. `Notifications`: The history of webhook alerts sent out.

### 🚦 The Queue System (BullMQ + Redis)
If the engine finds 5,000 errors, we can't send 5,000 webhooks at exactly the same microsecond—it would crash the server! 
Instead, the backend uses **Redis & BullMQ**. It drops the 5,000 alerts into a "digital waiting room" (the Queue). A separate worker script (`worker.js`) neatly picks them up one by one and sends them. If the internet crashes, the queue safely holds them and automatically retries later.

---

## 5. Step-by-Step Workflow (How to Use It)

Want to see all of this in action? Follow these steps exactly:

**Phase 1: Setup & Pretend Order Data**
1. Make sure your databases are running (`docker-compose up -d`) and you have started both the frontend and backend servers using `npm run dev`.
2. I have generated a special mock file for you named **`Test_Settlements.csv`**. You will find it sitting directly in your main `CleverBook Assignment` project folder. 
3. *Why this file?* It was mathematically generated to perfectly trigger every rule in our engine against the mock database! It has intentional COD shortages, Weight Disputes, and Phantom RTOs sprinkled throughout its 50 rows.

**Phase 2: Ingest the Courier Data (Batches)**
1. Open the frontend in your browser (`http://localhost:5173`).
2. On the **Dashboard**, drag and drop the **`Test_Settlements.csv`** file from your project folder directly into the **Data Ingestion** window, and click "Engage Reconciliation Engine" (Upload).
3. The Node.js backend has now stored this spreadsheet into MongoDB. You will see it appear under the **Active Clusters** list on the dashboard.
4. *Important Note on Data Timing:* Notice that your "Active Conflicts" and "Disputes by Vendor" cards still say `0`. This is NOT an error! When a file is uploaded, the engine initially places the thousands of rows into a `PENDING_REVIEW` (Hold) status. The engine hasn't audited them yet, so it doesn't know if there are disputes. 
5. You can upload multiple different files (like `Test_Settlements_2.csv`). Each uploaded file is given a unique `Batch Reference` so they stay neatly organized. You can delete specific uploads here if you made a mistake.

**Phase 3: Run the Engine (Initiate Sequence)**
1. Go to the **Reconciliation Queue** tab on the left menu.
2. In the top right, you will see a dropdown selector. Because you can upload multiple different CSV files (Batches), this tool lets you explicitly select *which* active cluster you want to audit right now. Let's select "All Clusters".
3. Click the **"Initiate Sequence"** button.
4. *What's happening?* The backend pulls the exact batch of rows out of `PENDING_REVIEW`, loops through them, compares the courier math against our internal database, and applies our strict rules.
5. Once it completes successfully, **NOW** you can return to the Dashboard. You will see the "Active Conflicts" dramatically spike, and the "Disputes by Vendor Interface" correctly sort the failed rows by Courier!

**Phase 4: Inspect the Damage**
1. Go to the **Settlements** tab on the left menu.
2. You will see some records marked as green `Matched` and some marked as red `Discrepancy`.
3. Click the **"Details"** button on a red Discrepancy row. 
4. A beautiful pop-up will appear telling you exactly *why* it failed (e.g., "Expected COD: 500, Settled: 400" -> COD_SHORTAGE).

**Phase 5: Check the Alert System**
1. Go to the **Notifications** tab.
2. You will see a log of "Webhooks". This proves that when the engine found a discrepancy in Phase 3, it successfully pushed an alert into the Redis Queue, the background worker picked it up, and successfully "Delivered" the notification.
