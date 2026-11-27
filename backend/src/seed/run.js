// npm run seed: refresh demo accounts and the rolling demo calendar, then exit.
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import { DEMO_PASSWORD, demoUsers, seedDemoData } from "./demoData.js";

dotenv.config();
await connectDB();
const { events, notifications } = await seedDemoData();
console.log(`Demo events: ${events.total} in range (${events.added} added, ${events.removed} removed).`);
if (notifications) console.log(`Added ${notifications} starter notifications.`);
console.log(`Demo accounts (password "${DEMO_PASSWORD}"): ${demoUsers.map((u) => u.email).join(", ")}`);
await mongoose.disconnect();
