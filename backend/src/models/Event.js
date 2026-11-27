import mongoose from "mongoose";
//creating a schema for bookinge event
//represents booking made by a user
const eventSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true 
    },
    description: { 
        type: String, 
        required: true 
    },
    date: { 
        type: Date, 
        required: true 
    },
    location: {
        type: String,
        required: true
    },
    // e.g. cultural, academic, sports — used by the search/filter API
    category: {
        type: String,
    },
    // Set by the server from the signed-in club admin, never taken from the request body
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    // Sample events generated for demos (see src/seed/demoData.js); hidden from API responses
    isDemo: {
        type: Boolean,
        default: false,
        select: false,
    },
}, { timestamps: true });//automatically includes createdAt and updatedAt fields

const EventModel = mongoose.model('event', eventSchema);
export default EventModel;