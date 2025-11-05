import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.model.js";
import Doctor from "../models/Doctor.model.js";

dotenv.config();

const sampleDoctors = [
  // Maharashtra
  {
    name: "Dr. Rajesh Kumar",
    email: "rajesh.kumar@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Mumbai, Maharashtra",
    bio: "Senior Cardiologist with 15+ years of experience in treating heart diseases.",
    approved: true
  },
  {
    name: "Dr. Anjali Desai",
    email: "anjali.desai@medconnect.com",
    password: "doctor123",
    specialization: "Gynecologist",
    location: "Pune, Maharashtra",
    bio: "Women's health specialist with expertise in obstetrics and gynecology.",
    approved: true
  },
  {
    name: "Dr. Neha Gupta",
    email: "neha.gupta@medconnect.com",
    password: "doctor123",
    specialization: "Psychiatrist",
    location: "Mumbai, Maharashtra",
    bio: "Mental health specialist helping patients with anxiety, depression, and stress management.",
    approved: true
  },
  {
    name: "Dr. Sameer Joshi",
    email: "sameer.joshi@medconnect.com",
    password: "doctor123",
    specialization: "Orthopedic",
    location: "Nagpur, Maharashtra",
    bio: "Orthopedic surgeon specializing in trauma and joint replacement.",
    approved: true
  },
  
  // Delhi
  {
    name: "Dr. Priya Sharma",
    email: "priya.sharma@medconnect.com",
    password: "doctor123",
    specialization: "Dermatologist",
    location: "Delhi, Delhi",
    bio: "Expert in skin care and cosmetic dermatology. Practicing for over 12 years.",
    approved: true
  },
  {
    name: "Dr. Arvind Kapoor",
    email: "arvind.kapoor@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Delhi, Delhi",
    bio: "Renowned cardiologist with expertise in interventional cardiology.",
    approved: true
  },
  {
    name: "Dr. Sunita Mehta",
    email: "sunita.mehta@medconnect.com",
    password: "doctor123",
    specialization: "Pediatrician",
    location: "Delhi, Delhi",
    bio: "Pediatrician with specialization in neonatology and child development.",
    approved: true
  },
  
  // Karnataka
  {
    name: "Dr. Amit Patel",
    email: "amit.patel@medconnect.com",
    password: "doctor123",
    specialization: "Orthopedic",
    location: "Bengaluru, Karnataka",
    bio: "Specialized in joint replacement and sports medicine.",
    approved: true
  },
  {
    name: "Dr. Ramesh Rao",
    email: "ramesh.rao@medconnect.com",
    password: "doctor123",
    specialization: "Neurologist",
    location: "Bengaluru, Karnataka",
    bio: "Neurologist specializing in epilepsy and stroke management.",
    approved: true
  },
  {
    name: "Dr. Lakshmi Nair",
    email: "lakshmi.nair@medconnect.com",
    password: "doctor123",
    specialization: "Gynecologist",
    location: "Mysuru, Karnataka",
    bio: "Expert in laparoscopic gynecology and infertility treatment.",
    approved: true
  },
  
  // Tamil Nadu
  {
    name: "Dr. Vikram Singh",
    email: "vikram.singh@medconnect.com",
    password: "doctor123",
    specialization: "Neurologist",
    location: "Chennai, Tamil Nadu",
    bio: "Neurologist specializing in brain and nervous system disorders.",
    approved: true
  },
  {
    name: "Dr. Suresh Iyer",
    email: "suresh.iyer@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Chennai, Tamil Nadu",
    bio: "Experienced cardiologist specializing in preventive cardiology and heart disease management.",
    approved: true
  },
  {
    name: "Dr. Meenakshi Sundaram",
    email: "meenakshi.sundaram@medconnect.com",
    password: "doctor123",
    specialization: "Dermatologist",
    location: "Coimbatore, Tamil Nadu",
    bio: "Dermatologist specializing in skin diseases and aesthetic procedures.",
    approved: true
  },
  
  // Telangana
  {
    name: "Dr. Meera Reddy",
    email: "meera.reddy@medconnect.com",
    password: "doctor123",
    specialization: "Pediatrician",
    location: "Hyderabad, Telangana",
    bio: "Caring pediatrician with 10 years of experience in child healthcare.",
    approved: true
  },
  {
    name: "Dr. Venkatesh Naidu",
    email: "venkatesh.naidu@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Hyderabad, Telangana",
    bio: "Cardiologist with expertise in cardiac imaging and preventive care.",
    approved: true
  },
  
  // West Bengal
  {
    name: "Dr. Sanjay Verma",
    email: "sanjay.verma@medconnect.com",
    password: "doctor123",
    specialization: "Dentist",
    location: "Kolkata, West Bengal",
    bio: "Dental surgeon specializing in cosmetic and restorative dentistry.",
    approved: true
  },
  {
    name: "Dr. Ananya Chatterjee",
    email: "ananya.chatterjee@medconnect.com",
    password: "doctor123",
    specialization: "Gynecologist",
    location: "Kolkata, West Bengal",
    bio: "Gynecologist with expertise in high-risk pregnancies and reproductive health.",
    approved: true
  },
  {
    name: "Dr. Subhash Bose",
    email: "subhash.bose@medconnect.com",
    password: "doctor123",
    specialization: "Orthopedic",
    location: "Kolkata, West Bengal",
    bio: "Orthopedic surgeon specializing in spine surgery and joint disorders.",
    approved: true
  },
  
  // Gujarat
  {
    name: "Dr. Ravi Mehta",
    email: "ravi.mehta@medconnect.com",
    password: "doctor123",
    specialization: "Ophthalmologist",
    location: "Ahmedabad, Gujarat",
    bio: "Eye specialist with expertise in cataract surgery and retinal diseases.",
    approved: true
  },
  {
    name: "Dr. Pooja Shah",
    email: "pooja.shah@medconnect.com",
    password: "doctor123",
    specialization: "Pediatrician",
    location: "Surat, Gujarat",
    bio: "Pediatrician specializing in child nutrition and developmental pediatrics.",
    approved: true
  },
  {
    name: "Dr. Harsh Patel",
    email: "harsh.patel@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Vadodara, Gujarat",
    bio: "Cardiologist with expertise in cardiac rehabilitation and preventive cardiology.",
    approved: true
  },
  
  // Rajasthan
  {
    name: "Dr. Kavita Joshi",
    email: "kavita.joshi@medconnect.com",
    password: "doctor123",
    specialization: "ENT Specialist",
    location: "Jaipur, Rajasthan",
    bio: "Ear, Nose, and Throat specialist treating all ENT related conditions.",
    approved: true
  },
  {
    name: "Dr. Mahesh Sharma",
    email: "mahesh.sharma@medconnect.com",
    password: "doctor123",
    specialization: "Orthopedic",
    location: "Jodhpur, Rajasthan",
    bio: "Orthopedic surgeon specializing in trauma and fracture management.",
    approved: true
  },
  {
    name: "Dr. Geeta Singh",
    email: "geeta.singh@medconnect.com",
    password: "doctor123",
    specialization: "Dermatologist",
    location: "Udaipur, Rajasthan",
    bio: "Dermatologist with expertise in skin cancer and dermatosurgery.",
    approved: true
  },
  
  // Andhra Pradesh
  {
    name: "Dr. Venkat Reddy",
    email: "venkat.reddy@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Visakhapatnam, Andhra Pradesh",
    bio: "Cardiologist specializing in cardiac electrophysiology and arrhythmia management.",
    approved: true
  },
  {
    name: "Dr. Padma Devi",
    email: "padma.devi@medconnect.com",
    password: "doctor123",
    specialization: "Gynecologist",
    location: "Vijayawada, Andhra Pradesh",
    bio: "Gynecologist with expertise in reproductive endocrinology and infertility.",
    approved: true
  },
  
  // Kerala
  {
    name: "Dr. Ramesh Menon",
    email: "ramesh.menon@medconnect.com",
    password: "doctor123",
    specialization: "Neurologist",
    location: "Kochi, Kerala",
    bio: "Neurologist specializing in movement disorders and neuroimmunology.",
    approved: true
  },
  {
    name: "Dr. Priya Nair",
    email: "priya.nair@medconnect.com",
    password: "doctor123",
    specialization: "Pediatrician",
    location: "Thiruvananthapuram, Kerala",
    bio: "Pediatrician with expertise in pediatric critical care and infectious diseases.",
    approved: true
  },
  {
    name: "Dr. Suresh Pillai",
    email: "suresh.pillai@medconnect.com",
    password: "doctor123",
    specialization: "Ophthalmologist",
    location: "Kozhikode, Kerala",
    bio: "Ophthalmologist specializing in glaucoma and diabetic retinopathy.",
    approved: true
  },
  
  // Punjab
  {
    name: "Dr. Harpreet Singh",
    email: "harpreet.singh@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Chandigarh, Punjab",
    bio: "Cardiologist with expertise in interventional cardiology and cardiac imaging.",
    approved: true
  },
  {
    name: "Dr. Amrit Kaur",
    email: "amrit.kaur@medconnect.com",
    password: "doctor123",
    specialization: "Gynecologist",
    location: "Amritsar, Punjab",
    bio: "Gynecologist specializing in minimally invasive gynecological surgery.",
    approved: true
  },
  {
    name: "Dr. Manpreet Singh",
    email: "manpreet.singh@medconnect.com",
    password: "doctor123",
    specialization: "Orthopedic",
    location: "Ludhiana, Punjab",
    bio: "Orthopedic surgeon with expertise in sports medicine and arthroscopy.",
    approved: true
  },
  
  // Uttar Pradesh
  {
    name: "Dr. Anil Kumar",
    email: "anil.kumar@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Lucknow, Uttar Pradesh",
    bio: "Cardiologist specializing in heart failure and cardiac transplantation.",
    approved: true
  },
  {
    name: "Dr. Rekha Singh",
    email: "rekha.singh@medconnect.com",
    password: "doctor123",
    specialization: "Pediatrician",
    location: "Kanpur, Uttar Pradesh",
    bio: "Pediatrician with expertise in pediatric emergency and intensive care.",
    approved: true
  },
  {
    name: "Dr. Rajesh Tiwari",
    email: "rajesh.tiwari@medconnect.com",
    password: "doctor123",
    specialization: "Neurologist",
    location: "Varanasi, Uttar Pradesh",
    bio: "Neurologist specializing in stroke management and neurocritical care.",
    approved: true
  },
  {
    name: "Dr. Sunita Verma",
    email: "sunita.verma@medconnect.com",
    password: "doctor123",
    specialization: "Dermatologist",
    location: "Agra, Uttar Pradesh",
    bio: "Dermatologist with expertise in autoimmune skin diseases and dermatopathology.",
    approved: true
  },
  
  // Madhya Pradesh
  {
    name: "Dr. Vikram Malhotra",
    email: "vikram.malhotra@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Bhopal, Madhya Pradesh",
    bio: "Cardiologist specializing in preventive cardiology and cardiac rehabilitation.",
    approved: true
  },
  {
    name: "Dr. Priyanka Jain",
    email: "priyanka.jain@medconnect.com",
    password: "doctor123",
    specialization: "Gynecologist",
    location: "Indore, Madhya Pradesh",
    bio: "Gynecologist with expertise in reproductive medicine and IVF.",
    approved: true
  },
  
  // Bihar
  {
    name: "Dr. Rajendra Prasad",
    email: "rajendra.prasad@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Patna, Bihar",
    bio: "Cardiologist with expertise in cardiac catheterization and angioplasty.",
    approved: true
  },
  {
    name: "Dr. Anjali Sinha",
    email: "anjali.sinha@medconnect.com",
    password: "doctor123",
    specialization: "Pediatrician",
    location: "Patna, Bihar",
    bio: "Pediatrician specializing in pediatric cardiology and neonatology.",
    approved: true
  },
  
  // Odisha
  {
    name: "Dr. Bikash Pattnaik",
    email: "bikash.pattnaik@medconnect.com",
    password: "doctor123",
    specialization: "Orthopedic",
    location: "Bhubaneswar, Odisha",
    bio: "Orthopedic surgeon specializing in joint replacement and arthroplasty.",
    approved: true
  },
  {
    name: "Dr. Meera Das",
    email: "meera.das@medconnect.com",
    password: "doctor123",
    specialization: "Gynecologist",
    location: "Cuttack, Odisha",
    bio: "Gynecologist with expertise in high-risk obstetrics and maternal-fetal medicine.",
    approved: true
  },
  
  // Assam
  {
    name: "Dr. Pranab Baruah",
    email: "pranab.baruah@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Guwahati, Assam",
    bio: "Cardiologist specializing in cardiac imaging and non-invasive cardiology.",
    approved: true
  },
  {
    name: "Dr. Mitali Das",
    email: "mitali.das@medconnect.com",
    password: "doctor123",
    specialization: "Pediatrician",
    location: "Guwahati, Assam",
    bio: "Pediatrician with expertise in pediatric infectious diseases and vaccination.",
    approved: true
  },
  
  // Haryana
  {
    name: "Dr. Sandeep Kumar",
    email: "sandeep.kumar@medconnect.com",
    password: "doctor123",
    specialization: "Orthopedic",
    location: "Gurgaon, Haryana",
    bio: "Orthopedic surgeon specializing in sports injuries and joint preservation.",
    approved: true
  },
  {
    name: "Dr. Kavita Sharma",
    email: "kavita.sharma@medconnect.com",
    password: "doctor123",
    specialization: "Dermatologist",
    location: "Faridabad, Haryana",
    bio: "Dermatologist with expertise in cosmetic dermatology and laser therapy.",
    approved: true
  },
  
  // Jharkhand
  {
    name: "Dr. Ravi Kumar",
    email: "ravi.kumar@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Ranchi, Jharkhand",
    bio: "Cardiologist specializing in cardiac electrophysiology and device therapy.",
    approved: true
  },
  
  // Chhattisgarh
  {
    name: "Dr. Suresh Sahu",
    email: "suresh.sahu@medconnect.com",
    password: "doctor123",
    specialization: "Pediatrician",
    location: "Raipur, Chhattisgarh",
    bio: "Pediatrician with expertise in pediatric pulmonology and asthma management.",
    approved: true
  },
  
  // Uttarakhand
  {
    name: "Dr. Ramesh Negi",
    email: "ramesh.negi@medconnect.com",
    password: "doctor123",
    specialization: "Orthopedic",
    location: "Dehradun, Uttarakhand",
    bio: "Orthopedic surgeon specializing in trauma surgery and fracture management.",
    approved: true
  },
  
  // Himachal Pradesh
  {
    name: "Dr. Sunil Thakur",
    email: "sunil.thakur@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Shimla, Himachal Pradesh",
    bio: "Cardiologist with expertise in preventive cardiology and cardiac rehabilitation.",
    approved: true
  },
  
  // Goa
  {
    name: "Dr. Maria Fernandes",
    email: "maria.fernandes@medconnect.com",
    password: "doctor123",
    specialization: "Gynecologist",
    location: "Panaji, Goa",
    bio: "Gynecologist specializing in reproductive health and family planning.",
    approved: true
  },
  
  // Tripura
  {
    name: "Dr. Debashish Das",
    email: "debashish.das@medconnect.com",
    password: "doctor123",
    specialization: "Pediatrician",
    location: "Agartala, Tripura",
    bio: "Pediatrician with expertise in child development and behavioral pediatrics.",
    approved: true
  },
  
  // Manipur
  {
    name: "Dr. Prem Singh",
    email: "prem.singh@medconnect.com",
    password: "doctor123",
    specialization: "Ophthalmologist",
    location: "Imphal, Manipur",
    bio: "Ophthalmologist specializing in cataract surgery and corneal diseases.",
    approved: true
  },
  
  // Meghalaya
  {
    name: "Dr. John Kharkongor",
    email: "john.kharkongor@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Shillong, Meghalaya",
    bio: "Cardiologist with expertise in non-invasive cardiology and cardiac imaging.",
    approved: true
  },
  
  // Nagaland
  {
    name: "Dr. Temjen Ao",
    email: "temjen.ao@medconnect.com",
    password: "doctor123",
    specialization: "Pediatrician",
    location: "Kohima, Nagaland",
    bio: "Pediatrician specializing in pediatric emergency and critical care.",
    approved: true
  },
  
  // Mizoram
  {
    name: "Dr. Lalthanmawia",
    email: "lalthanmawia@medconnect.com",
    password: "doctor123",
    specialization: "Orthopedic",
    location: "Aizawl, Mizoram",
    bio: "Orthopedic surgeon with expertise in trauma and orthopedic oncology.",
    approved: true
  },
  
  // Arunachal Pradesh
  {
    name: "Dr. Tashi Wangchuk",
    email: "tashi.wangchuk@medconnect.com",
    password: "doctor123",
    specialization: "Gynecologist",
    location: "Itanagar, Arunachal Pradesh",
    bio: "Gynecologist with expertise in reproductive medicine and infertility treatment.",
    approved: true
  },
  
  // Sikkim
  {
    name: "Dr. Tenzing Bhutia",
    email: "tenzing.bhutia@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Gangtok, Sikkim",
    bio: "Cardiologist specializing in preventive cardiology and cardiac risk assessment.",
    approved: true
  },
  
  // Puducherry
  {
    name: "Dr. Lakshmi Raman",
    email: "lakshmi.raman@medconnect.com",
    password: "doctor123",
    specialization: "Dermatologist",
    location: "Puducherry, Puducherry",
    bio: "Dermatologist with expertise in dermatosurgery and aesthetic dermatology.",
    approved: true
  },
  
  // Chandigarh (Union Territory)
  {
    name: "Dr. Maninder Kaur",
    email: "maninder.kaur@medconnect.com",
    password: "doctor123",
    specialization: "Neurologist",
    location: "Chandigarh, Chandigarh",
    bio: "Neurologist specializing in epilepsy management and neurophysiology.",
    approved: true
  },
  
  // Jammu and Kashmir
  {
    name: "Dr. Mushtaq Ahmad",
    email: "mushtaq.ahmad@medconnect.com",
    password: "doctor123",
    specialization: "Cardiologist",
    location: "Srinagar, Jammu and Kashmir",
    bio: "Cardiologist with expertise in interventional cardiology and cardiac imaging.",
    approved: true
  },
  {
    name: "Dr. Fatima Mir",
    email: "fatima.mir@medconnect.com",
    password: "doctor123",
    specialization: "Gynecologist",
    location: "Jammu, Jammu and Kashmir",
    bio: "Gynecologist specializing in minimally invasive surgery and reproductive health.",
    approved: true
  }
];

async function seedDoctors() {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      console.error("MONGO_URI not set in environment");
      process.exit(1);
    }

    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");

    let created = 0;
    let skipped = 0;

    for (const docData of sampleDoctors) {
      const { name, email, password, specialization, location, bio, approved } = docData;

      // Check if email already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        console.log(`⏭️  Skipped ${name} - email already exists`);
        skipped++;
        continue;
      }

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
        approved
      });

      console.log(`✅ Created ${name} - ${specialization} in ${location}`);
      created++;
    }

    console.log(`\n📊 Summary: ${created} doctors created, ${skipped} skipped`);
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
    process.exit(0);
  } catch (err) {
    console.error("Error seeding doctors:", err);
    process.exit(1);
  }
}

seedDoctors();

