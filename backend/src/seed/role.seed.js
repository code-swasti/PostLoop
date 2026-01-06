const mongoose = require("mongoose");
require("dotenv").config();
const Role = require("../models/Role.model.js");

const seedRole = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("DB Connected");

    const roles = [{ role: "admin" }, { role: "user" }];

    for (const r of roles) {
      const exists = await Role.findOne({ role: r.role });
      if (!exists) {
        await Role.create(r);
        console.log(`Role created: ${r.role}`);
      } else {
        console.log(`Role already exists: ${r.role}`);
      }
    }

    process.exit(0);
  } catch (error) {
    console.error("Seeding failed", error);
    process.exit(1);
  }
};

seedRole();
