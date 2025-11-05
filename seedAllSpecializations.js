import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.model.js";
import Doctor from "../models/Doctor.model.js";

dotenv.config();

const specializations = [
  "Cardiologist",
  "Dermatologist",
  "Dentist",
  "Gynecologist",
  "Neurologist",
  "Orthopedic",
  "Pediatrician",
  "Psychiatrist",
  "Ophthalmologist",
  "ENT Specialist"
];

const states = [
  { state: "Maharashtra", cities: ["Mumbai", "Pune", "Nagpur"] },
  { state: "Delhi", cities: ["Delhi"] },
  { state: "Karnataka", cities: ["Bengaluru", "Mysuru"] },
  { state: "Tamil Nadu", cities: ["Chennai", "Coimbatore"] },
  { state: "Telangana", cities: ["Hyderabad"] },
  { state: "West Bengal", cities: ["Kolkata"] },
  { state: "Gujarat", cities: ["Ahmedabad", "Surat", "Vadodara"] },
  { state: "Rajasthan", cities: ["Jaipur", "Jodhpur", "Udaipur"] },
  { state: "Andhra Pradesh", cities: ["Visakhapatnam", "Vijayawada"] },
  { state: "Kerala", cities: ["Kochi", "Thiruvananthapuram", "Kozhikode"] },
  { state: "Punjab", cities: ["Chandigarh", "Amritsar", "Ludhiana"] },
  { state: "Uttar Pradesh", cities: ["Lucknow", "Kanpur", "Varanasi", "Agra"] },
  { state: "Madhya Pradesh", cities: ["Bhopal", "Indore"] },
  { state: "Bihar", cities: ["Patna"] },
  { state: "Odisha", cities: ["Bhubaneswar", "Cuttack"] },
  { state: "Assam", cities: ["Guwahati"] },
  { state: "Haryana", cities: ["Gurgaon", "Faridabad"] },
  { state: "Jharkhand", cities: ["Ranchi"] },
  { state: "Chhattisgarh", cities: ["Raipur"] },
  { state: "Uttarakhand", cities: ["Dehradun"] },
  { state: "Himachal Pradesh", cities: ["Shimla"] },
  { state: "Goa", cities: ["Panaji"] },
  { state: "Tripura", cities: ["Agartala"] },
  { state: "Manipur", cities: ["Imphal"] },
  { state: "Meghalaya", cities: ["Shillong"] },
  { state: "Nagaland", cities: ["Kohima"] },
  { state: "Mizoram", cities: ["Aizawl"] },
  { state: "Arunachal Pradesh", cities: ["Itanagar"] },
  { state: "Sikkim", cities: ["Gangtok"] },
  { state: "Puducherry", cities: ["Puducherry"] },
  { state: "Chandigarh", cities: ["Chandigarh"] },
  { state: "Jammu and Kashmir", cities: ["Srinagar", "Jammu"] }
];

const specializationBios = {
  "Cardiologist": "Expert in heart diseases, cardiac procedures, and preventive cardiology.",
  "Dermatologist": "Specialist in skin diseases, cosmetic dermatology, and dermatosurgery.",
  "Dentist": "Dental surgeon specializing in general, cosmetic, and restorative dentistry.",
  "Gynecologist": "Women's health specialist with expertise in obstetrics and gynecology.",
  "Neurologist": "Specialist in brain and nervous system disorders, epilepsy, and stroke management.",
  "Orthopedic": "Orthopedic surgeon specializing in joint replacement, trauma, and sports medicine.",
  "Pediatrician": "Child healthcare specialist with expertise in pediatric care and development.",
  "Psychiatrist": "Mental health specialist helping with anxiety, depression, and stress management.",
  "Ophthalmologist": "Eye specialist with expertise in cataract surgery, glaucoma, and retinal diseases.",
  "ENT Specialist": "Ear, Nose, and Throat specialist treating all ENT related conditions."
};

function generateDoctorName(state, specialization, index) {
  const firstNames = ["Rajesh", "Priya", "Amit", "Anjali", "Vikram", "Meera", "Sanjay", "Neha", "Ravi", "Kavita", "Suresh", "Sunita", "Arvind", "Lakshmi", "Ramesh", "Padma", "Venkat", "Harpreet", "Anil", "Rekha"];
  const lastNames = ["Kumar", "Sharma", "Patel", "Desai", "Singh", "Reddy", "Verma", "Gupta", "Mehta", "Joshi", "Iyer", "Nair", "Rao", "Devi", "Naidu", "Kaur", "Tiwari", "Malhotra", "Prasad", "Das"];
  
  const stateCode = state.substring(0, 3).toLowerCase();
  const specCode = specialization.substring(0, 3).toLowerCase();
  const nameIndex = (index + state.length + specialization.length) % firstNames.length;
  
  return `Dr. ${firstNames[nameIndex]} ${lastNames[(nameIndex + index) % lastNames.length]}`;
}

async function seedAllSpecializations() {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      console.error("MONGO_URI not set in environment");
      process.exit(1);
    }

    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB\n");

    let created = 0;
    let skipped = 0;

    for (const stateData of states) {
      const { state, cities } = stateData;
      const primaryCity = cities[0];
      
      for (let specIndex = 0; specIndex < specializations.length; specIndex++) {
        const specialization = specializations[specIndex];
        
        // Generate unique email
        const stateCode = state.replace(/\s+/g, '').toLowerCase();
        const specCode = specialization.toLowerCase().replace(/\s+/g, '');
        const email = `dr.${specCode}.${stateCode}.${specIndex + 1}@medconnect.com`;
        
        // Check if email already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
          console.log(`⏭️  Skipped ${specialization} in ${state} - already exists`);
          skipped++;
          continue;
        }

        // Generate doctor name
        const name = generateDoctorName(state, specialization, specIndex);
        const password = "doctor123";
        const location = `${primaryCity}, ${state}`;
        const bio = specializationBios[specialization];

        try {
          // Hash password
          const passwordHash = await bcrypt.hash(password, 10);

          // Create user
          const user = await User.create({
            name,
            email,
            passwordHash,
            role: "doctor"
          });

          // Create doctor profile
          await Doctor.create({
            userId: user._id,
            specialization,
            location,
            bio,
            approved: true
          });

          console.log(`✅ Created ${name} - ${specialization} in ${location}`);
          created++;
        } catch (err) {
          console.error(`❌ Error creating ${name}: ${err.message}`);
        }
      }
    }

    console.log(`\n📊 Summary: ${created} doctors created, ${skipped} skipped`);
    console.log(`📈 Total: ${specializations.length} specializations × ${states.length} states = ${specializations.length * states.length} potential doctors`);
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
    process.exit(0);
  } catch (err) {
    console.error("Error seeding doctors:", err);
    process.exit(1);
  }
}

seedAllSpecializations();

