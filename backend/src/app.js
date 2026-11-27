import express from "express";
import mongoose from "mongoose";
import cors from "cors";

import connectDB from "./config/db.js";
import initializeRoutes from "./routes/index.js";
import { seedDemoData } from "./seed/demoData.js";

const DAY_MS = 24 * 60 * 60 * 1000;

// Keeps the demo calendar current: adds newly in-range events and drops old ones.
const refreshDemoData = async () => {
    try {
        const { events } = await seedDemoData();
        console.log(`Demo data ready: ${events.total} events (${events.added} added, ${events.removed} removed)`);
    } catch (error) {
        console.error("Demo data refresh failed:", error.message);
    }
};

const initialize = async (app) => {
    // Connect to MongoDB
    await connectDB();

    if (process.env.SEED_DEMO_DATA === "true") {
        await refreshDemoData();
        setInterval(refreshDemoData, DAY_MS).unref();
    }

    // Middleware
    app.use(cors()); // Handle cross-origin requests
    app.use(express.json()); // Parse JSON request bodies
    app.use(express.urlencoded({ extended: true })); // Parse URL-encoded data

    // Initialize routes
    initializeRoutes(app);

    // Base route
    app.get("/", (req, res) => {
        res.send("API is running...");
    });
};

export default initialize;
