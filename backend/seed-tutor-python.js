const mongoose = require("mongoose");
require("dotenv").config();
async function seed(){
  await mongoose.connect(process.env.MONGODB_URI);
  const Course = require("./models/Course");
  const lessons = [
    { moduleId: 1, title: "What is Python? + Your First Code", explain: "Python is like talking to your computer in simple English. You tell it what to do, it does it. Fun and easy peasy!", code: "print('Hello ObliXel!')\nprint('I am learning Python')", task: "Change the message to your name and run it in your mind. What will it print?" },
    { moduleId: 2, title: "Variables, Data Types & Input", explain: "A variable is a box with a name. You put a value inside, you can use it later.", code: "name = 'Joe'\nage = 20\nprint(name, 'is', age)", task: "Make a variable called city, put your city in it, print it." },
    { moduleId: 3, title: "Numbers, Strings & String Tricks", explain: "Numbers do maths, strings are text in quotes. You can join strings, repeat them, make them shout.", code: "print(2 + 3)\nprint('Hi ' * 3)\nprint('python'.upper())", task: "Print your name in UPPERCASE using .upper()." },
    { moduleId: 4, title: "If / Else - Decisions", explain: "If this is true, do this. Else, do that. Like real life decisions.", code: "age = 18\nif age >= 18:\n    print('You can vote!')\nelse:\n    print('Wait a bit!')", task: "Change age to 15. What prints now?" },
    { moduleId: 5, title: "Loops - For & While", explain: "Loop = do it again and again, without typing it 100 times.", code: "for i in range(1, 6):\n    print('Day', i)", task: "Make a loop that prints numbers 1 to 10." },
    { moduleId: 6, title: "Lists, Tuples & Sets", explain: "A list is a shopping bag - many items in one box.", code: "fruits = ['mango', 'banana', 'apple']\nprint(fruits[0])\nprint(len(fruits))", task: "Add your favourite fruit to the list and print the list." },
    { moduleId: 7, title: "Dictionaries & Real Data", explain: "A dictionary is name -> value. Like a phone book.", code: "student = {'name': 'Joe', 'course': 'Python'}\nprint(student['name'])", task: "Add 'city' to your student dictionary." },
    { moduleId: 8, title: "Functions - Write Once, Use Everywhere", explain: "A function is a recipe. Write once, call it anytime.", code: "def greet(name):\n    print('Hello', name)\n\ngreet('Joe')", task: "Make a function that says Goodbye to your name." },
    { moduleId: 9, title: "Errors, Debugging & How to Fix Bugs Like a Pro", explain: "Bugs are normal! Even pros get them. Read the error, find the line, fix it, smile.", code: "print('Hello') # missing quote = error\nprint('Hello') # fixed!", task: "What does SyntaxError mean? Tell Tutor in your words." },
    { moduleId: 10, title: "Files & Working With Real Data", explain: "Save your work to a file, read it back later. Real apps do this.", code: "with open('notes.txt', 'w') as f:\n    f.write('I love Python')", task: "Write your name to a file called me.txt" },
    { moduleId: 11, title: "OOP - Classes", explain: "A class is a blueprint. An object is the house built from it.", code: "class Student:\n    def __init__(self, name):\n        self.name = name\n\ns = Student('Joe')\nprint(s.name)", task: "Make a class Car with colour." },
    { moduleId: 12, title: "Modules, Libraries & APIs", explain: "Don't reinvent the wheel. Import a library, use its superpowers.", code: "import random\nprint(random.randint(1, 10))", task: "Import math and print square root of 16." },
    { moduleId: 13, title: "BUILD A CALCULATOR - Full Project", explain: "Time to build! Calculator: ask 2 numbers, ask + - * /, show answer.", code: "a = 10\nb = 5\nprint(a + b)\nprint(a - b)\nprint(a * b)", task: "Add division to your calculator." },
    { moduleId: 14, title: "BUILD TO-DO APP + QUIZ APP", explain: "To-Do App: list, add, remove. Quiz App: ask, check, score.", code: "todos = []\ntodos.append('Learn Python')\nprint(todos)", task: "Add 3 todos, print them." },
    { moduleId: 15, title: "Final Project + Interview Prep + Final Exam", explain: "You did it! Build one full app of your choice, explain it like a pro. You are ready for interviews.", code: "print('I am a Python Developer!')", task: "Tell Tutor: what app will you build for your final project?" }
  ];
  const course = await Course.findOne({ $or: [{ courseId: 'pyt' }, { courseId: 'PYT' }, { slug: 'python-programming' }] });
  if (!course) { console.log('PYT NOT FOUND'); await mongoose.disconnect(); return; }
  course.tutorLessons = lessons;
  await course.save();
  console.log('TUTOR SEEDED:', course.name, '| lessons:', lessons.length);
  await mongoose.disconnect();
}
seed();