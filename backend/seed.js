const dotenv = require("dotenv");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/user");
const Chamber = require("./models/chamber");
const Booking = require("./models/booking");
const Lot = require("./models/lot");
const Billing = require("./models/billing");

dotenv.config();

async function seed() {
    await connectDB();
    console.log("Seeding ColdSlot local database...");

    // 1. Seed Users (Admin, Operator, Trader, User)
    const usersData = [
        {
            name: "ColdSlot Admin",
            email: "admin@coldslot.com",
            password: await bcrypt.hash("Admin@123", 10),
            age: 32,
            role: "admin",
            phone: "+91 98765 43210",
            address: "ColdSlot HQ, Chennai"
        },
        {
            name: "Suresh Operator",
            email: "operator@coldslot.com",
            password: await bcrypt.hash("Operator@123", 10),
            age: 29,
            role: "operator",
            phone: "+91 98765 43211",
            address: "Facility Block A, Chennai"
        },
        {
            name: "Karthik Trader",
            email: "trader@coldslot.com",
            password: await bcrypt.hash("Trader@123", 10),
            age: 34,
            role: "trader",
            phone: "+91 98765 43212",
            address: "Koyambedu Market, Chennai"
        },
        {
            name: "Priya Farms",
            email: "user@coldslot.com",
            password: await bcrypt.hash("User@123", 10),
            age: 27,
            role: "user",
            phone: "+91 98765 43213",
            address: "Madurai Agro Park"
        }
    ];

    const usersByEmail = {};
    for (const u of usersData) {
        let existing = await User.findOne({ email: u.email });
        if (!existing) {
            existing = await User.create(u);
            console.log(`Created user: ${u.email} (${u.role})`);
        } else {
            console.log(`User already exists: ${u.email}`);
        }
        usersByEmail[u.email] = existing;
    }

    // 2. Seed Chambers
    const chambersData = [
        {
            chamberName: "Alpha Chiller",
            chamberNumber: "CH-101",
            zoneType: "Chilled",
            capacity: 500,
            availableCapacity: 500,
            temperature: 2,
            ratePerUnitPerDay: 15,
            status: "Available"
        },
        {
            chamberName: "Beta Freezer",
            chamberNumber: "CH-102",
            zoneType: "Frozen",
            capacity: 400,
            availableCapacity: 400,
            temperature: -18,
            ratePerUnitPerDay: 25,
            status: "Available"
        },
        {
            chamberName: "Gamma Deep-Freeze",
            chamberNumber: "CH-103",
            zoneType: "Deep-Freeze",
            capacity: 300,
            availableCapacity: 300,
            temperature: -30,
            ratePerUnitPerDay: 35,
            status: "Available"
        },
        {
            chamberName: "Delta Fresh",
            chamberNumber: "CH-104",
            zoneType: "Chilled",
            capacity: 250,
            availableCapacity: 250,
            temperature: 4,
            ratePerUnitPerDay: 12,
            status: "Available"
        },
        {
            chamberName: "Epsilon Maintenance",
            chamberNumber: "CH-105",
            zoneType: "Frozen",
            capacity: 200,
            availableCapacity: 200,
            temperature: -15,
            ratePerUnitPerDay: 20,
            status: "Maintenance"
        }
    ];

    const chambersByNumber = {};
    for (const ch of chambersData) {
        let existing = await Chamber.findOne({ chamberName: ch.chamberName });
        if (!existing) {
            existing = await Chamber.create(ch);
            console.log(`Created chamber: ${ch.chamberName}`);
        }
        chambersByNumber[ch.chamberNumber] = existing;
    }

    // 3. Seed Bookings, Lots & Billings only if none of our sample bookings exist yet
    const existingSampleBookings = await Booking.countDocuments({
        notes: { $regex: /^\[Sample\]/ }
    });

    if (existingSampleBookings === 0) {
        const trader = usersByEmail["trader@coldslot.com"];
        const regularUser = usersByEmail["user@coldslot.com"];
        const ch101 = chambersByNumber["CH-101"];
        const ch102 = chambersByNumber["CH-102"];
        const ch103 = chambersByNumber["CH-103"];
        const ch104 = chambersByNumber["CH-104"];

        const b1 = await Booking.create({
            trader: trader._id,
            chamber: ch101._id,
            quantity: 120,
            weight: 1200,
            startDate: new Date("2026-12-01"),
            endDate: new Date("2026-12-20"),
            notes: "[Sample] Fresh Alphonso Mangoes",
            status: "Active"
        });
        ch101.availableCapacity = Math.max(0, ch101.availableCapacity - 120);
        await ch101.save();

        const b2 = await Booking.create({
            trader: trader._id,
            chamber: ch102._id,
            quantity: 80,
            weight: 800,
            startDate: new Date("2026-12-03"),
            endDate: new Date("2026-12-25"),
            notes: "[Sample] Frozen Green Peas",
            status: "Confirmed"
        });
        ch102.availableCapacity = Math.max(0, ch102.availableCapacity - 80);
        await ch102.save();

        const b3 = await Booking.create({
            trader: regularUser._id,
            chamber: ch103._id,
            quantity: 50,
            weight: 500,
            startDate: new Date("2026-11-20"),
            endDate: new Date("2026-12-05"),
            notes: "[Sample] Atlantic Salmon Fillets",
            status: "Completed"
        });

        await Booking.create({
            trader: regularUser._id,
            chamber: ch104._id,
            quantity: 60,
            weight: 600,
            startDate: new Date("2026-12-12"),
            endDate: new Date("2026-12-28"),
            notes: "[Sample] Organic Dairy Butter",
            status: "Pending"
        });

        // 4. Seed Lots
        const lot1 = await Lot.create({
            trader: trader._id,
            booking: b1._id,
            chamber: ch101._id,
            productName: "Fresh Alphonso Mangoes",
            quantity: 120,
            weight: 1200,
            storageStartDate: new Date("2026-12-01"),
            expiryDate: new Date("2026-12-30"),
            ratePerUnitPerDay: ch101.ratePerUnitPerDay,
            status: "Stored"
        });

        const lot2 = await Lot.create({
            trader: trader._id,
            booking: b2._id,
            chamber: ch102._id,
            productName: "Frozen Green Peas",
            quantity: 80,
            weight: 800,
            storageStartDate: new Date("2026-12-03"),
            expiryDate: new Date("2027-06-03"),
            ratePerUnitPerDay: ch102.ratePerUnitPerDay,
            status: "Stored"
        });

        const lot3 = await Lot.create({
            trader: regularUser._id,
            booking: b3._id,
            chamber: ch103._id,
            productName: "Atlantic Salmon Fillets",
            quantity: 50,
            weight: 500,
            storageStartDate: new Date("2026-11-20"),
            expiryDate: new Date("2027-02-20"),
            ratePerUnitPerDay: ch103.ratePerUnitPerDay,
            status: "Withdrawn"
        });

        // 5. Seed Bills
        // Bill 1: Paid (10 days * 120 * 15 + 200 = 18200)
        await Billing.create({
            trader: trader._id,
            lot: lot1._id,
            quantity: 120,
            storageDays: 10,
            ratePerUnitPerDay: ch101.ratePerUnitPerDay,
            storageCharges: 18000,
            additionalCharges: 200,
            totalAmount: 18200,
            billingDate: new Date("2026-12-11"),
            paymentDate: new Date("2026-12-11"),
            notes: "[Sample] Partial cycle invoice",
            status: "Paid"
        });

        // Bill 2: Pending (7 days * 80 * 25 + 150 = 14150)
        await Billing.create({
            trader: trader._id,
            lot: lot2._id,
            quantity: 80,
            storageDays: 7,
            ratePerUnitPerDay: ch102.ratePerUnitPerDay,
            storageCharges: 14000,
            additionalCharges: 150,
            totalAmount: 14150,
            billingDate: new Date("2026-12-10"),
            notes: "[Sample] Handling & storage fee",
            status: "Pending"
        });

        // Bill 3: Paid (15 days * 50 * 35 + 300 = 26550)
        await Billing.create({
            trader: regularUser._id,
            lot: lot3._id,
            quantity: 50,
            storageDays: 15,
            ratePerUnitPerDay: ch103.ratePerUnitPerDay,
            storageCharges: 26250,
            additionalCharges: 300,
            totalAmount: 26550,
            billingDate: new Date("2026-12-05"),
            paymentDate: new Date("2026-12-05"),
            notes: "[Sample] Final withdrawal bill",
            status: "Paid"
        });

        console.log("Created sample bookings, lots, and billing records.");
    } else {
        console.log("Sample bookings/lots/bills already exist. Skipping duplicate seed.");
    }

    console.log("Seeding complete!");
    await mongoose.disconnect();
}

seed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
});
