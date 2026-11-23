const mongoose = require("mongoose");
require("dotenv").config();
async function seed(){
  await mongoose.connect(process.env.MONGODB_URI);
  const Course = require("./models/Course");
  await Course.deleteMany({ $or: [{courseId:"PYT"},{slug:"python-programming"},{name:"Python Programming - Complete Coding Course"}] });

  const moduleNames = [
    "Module 1: What is Python? + Your First Code",
    "Module 2: Variables, Data Types & Input",
    "Module 3: Numbers, Strings & String Tricks",
    "Module 4: If / Else - Decisions",
    "Module 5: Loops - For & While",
    "Module 6: Lists, Tuples & Sets",
    "Module 7: Dictionaries & Real Data",
    "Module 8: Functions - Write Once, Use Everywhere",
    "Module 9: Errors, Debugging & How to Fix Bugs Like a Pro",
    "Module 10: Files & Working With Real Data",
    "Module 11: OOP - Classes",
    "Module 12: Modules, Libraries & APIs",
    "Module 13: BUILD A CALCULATOR - Full Project",
    "Module 14: BUILD TO-DO APP + QUIZ APP",
    "Module 15: Final Project + Interview Prep + Final Exam"
  ];
  const modules = moduleNames.map((name,i)=>({ moduleId: i+1, name, duration: "45 min", quizQuestions: 5, videoUrl: "" }));

  const doc = await Course.create({
    courseId: "PYT",
    name: "Python Programming - Complete Coding Course",
    abbreviation: "PYT",
    level: "Professional",
    description: "Learn Python from zero to building real apps with Prof. Code live. 15 modules, virtual computer, challenges, AI-to-code in every lesson. Coding made easy peasy. Includes Calculator project, To-Do App, Mid Exam, Final Exam, Certificate.",
    examPrice: 99.99,
    pathPrice: 10.99,
    price: 10.99,
    enrollPrice: 10.99,
    bundlePrice: 10.99,
    thumbnail: "https://www.oblixelacademy.com/images/python-course.jpg",
    image: "https://www.oblixelacademy.com/images/python-course.jpg",
    icon: "fa-code",
    category: "Coding",
    color: "green",
    duration: "15 weeks",
    totalModules: 15,
    modules,
    enrolledCount: 1,
    prerequisite: null,
    isActive: true,
    slug: "python-programming",
    displayOrder: 0,
  });
  console.log("✅ CREATED:", doc.name, "| courseId:", doc.courseId, "| price:", doc.price, "| modules:", doc.modules.length);
  await mongoose.disconnect();
}
seed();
