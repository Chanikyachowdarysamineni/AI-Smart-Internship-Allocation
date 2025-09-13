import bcrypt from "bcryptjs";
import { connectDB, disconnectDB } from "../config/db.js";
import { User } from "../models/User.js";
import { Company } from "../models/Company.js";
import { Opportunity } from "../models/Opportunity.js";

async function main() {
  await connectDB();

  const adminEmail = "admin@example.com";
  const existing = await User.findOne({ email: adminEmail }).lean();
  if (!existing) {
    const hash = await bcrypt.hash("password123", 10);
    await User.create({ email: adminEmail, name: "Admin", passwordHash: hash, role: "ADMIN" });
  }

  let company = await Company.findOne();
  if (!company) {
    company = await Company.create({ name: "Acme Corp", description: "Innovative solutions" });
  }

  const oppCount = await Opportunity.countDocuments();
  if (oppCount === 0) {
    await Opportunity.insertMany([
      { title: "Frontend Intern", description: "React/Next.js internship", companyId: company._id },
      { title: "Backend Intern", description: "Node/Mongo internship", companyId: company._id },
    ]);
  }

  console.log("Seed completed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectDB();
  });
