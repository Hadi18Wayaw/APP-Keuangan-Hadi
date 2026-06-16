import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

// Enable JSON parse for POST requests
app.use(express.json());

// Google Apps Script Web App URL
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx_qQ_o26bsrhYcrvqmVo7XUg2ZMbLeiCprFHpexkXrNMTZAftPUXaxR3iHiYW5Ts-C/exec";

// Fallback in-memory database in case the Google Script returns HTML or is not fully set up
let localTransactions: any[] = [];

// API Endpoints
// 1. GET Transactions
app.get("/api/transactions", async (req, res) => {
  try {
    // Try calling the Apps Script containing doGet action
    const queryUrl = `${SCRIPT_URL}?action=getTransactions`;
    console.log(`Fetching transactions from Apps Script: ${queryUrl}`);
    
    const response = await fetch(queryUrl, { 
      method: "GET",
      headers: {
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const contentType = response.headers.get("content-type") || "";
    // If it returns HTML, it means the Google Script is still in HTML form output, not JSON.
    if (contentType.includes("html") || response.status === 200 && !contentType.includes("json")) {
      const text = await response.text();
      if (text.trim().startsWith("<!DOCTYPE") || text.trim().startsWith("<html")) {
        console.warn("Apps Script returned HTML instead of JSON. Google Apps Script api is not configured yet. Using server-side fallback.");
        return res.json({ 
          status: "fallback", 
          message: "Google Apps Script returned web page, using server-side local cache.",
          data: localTransactions 
        });
      }
    }

    const data = await response.json();
    console.log("Successfully fetched transactions from Google Sheets:", data);
    res.json(data);
  } catch (error: any) {
    console.error("Failed to fetch from Google Sheets, using fallback:", error.message);
    res.json({ 
      status: "fallback", 
      message: `Failed to connect: ${error.message}. Using cache.`,
      data: localTransactions 
    });
  }
});

// 2. POST Transaction (Add)
app.post("/api/transactions", async (req, res) => {
  try {
    const transactionData = req.body;
    console.log("Creating transaction:", transactionData);

    const transactionId = "TX_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
    const newTransaction = {
      transactionId,
      date: transactionData.date || new Date().toISOString().split('T')[0],
      type: transactionData.type || "Pemasukan",
      category: transactionData.category || "Umum",
      amount: parseFloat(transactionData.amount) || 0,
      description: transactionData.description || ""
    };

    // Save to local cache first
    localTransactions.unshift(newTransaction);

    // Call the Google Apps Script API via POST
    const bodyPayload = {
      action: "addTransaction",
      data: newTransaction
    };

    console.log("Posting to Apps Script...");
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(bodyPayload)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("html")) {
      const text = await response.text();
      if (text.trim().startsWith("<!DOCTYPE") || text.trim().startsWith("<html")) {
        console.warn("Apps Script returned HTML on POST. Apps Script doGet/doPost API not fully set up. Saved to local cache.");
        return res.json({
          status: "success_local",
          message: "Transaksi disimpan secara lokal! Hubungkan Apps Script Anda agar ter-sinkronisasi ke Google Sheets.",
          data: newTransaction
        });
      }
    }

    const result = await response.json();
    console.log("Apps Script Response:", result);
    res.json(result);
  } catch (error: any) {
    console.error("Failed to post to Google Sheets, using local storage:", error.message);
    res.json({
      status: "success_local",
      message: "Transaksi disimpan di memori lokal (Koneksi Google Sheets gagal).",
      data: req.body
    });
  }
});

// 3. DELETE Transaction
app.delete("/api/transactions/:id", async (req, res) => {
  try {
    const id = req.params.id;
    console.log(`Deleting transaction index or ID: ${id}`);

    // Update local cache
    localTransactions = localTransactions.filter(tx => tx.transactionId !== id);

    // Call Google Apps Script API via POST
    const bodyPayload = {
      action: "deleteTransaction",
      id: id
    };

    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(bodyPayload)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("html")) {
      const text = await response.text();
      if (text.trim().startsWith("<!DOCTYPE") || text.trim().startsWith("<html")) {
        console.warn("Apps Script returned HTML on DELETE. Handled locally.");
        return res.json({
          status: "success",
          message: "Transaksi berhasil dihapus dari memori lokal!"
        });
      }
    }

    const result = await response.json();
    res.json(result);
  } catch (error: any) {
    console.error("Failed to delete from Google Sheets, using local cache:", error.message);
    res.json({
      status: "success",
      message: "Transaksi berhasil dihapus dari memori lokal."
    });
  }
});

// Start the server with Vite middleware in development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
