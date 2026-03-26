const { GoogleGenerativeAI } = require("@google/generative-ai");
const dotenv = require('dotenv');

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "invalid-key");

const isApiKeyMissing = () => {
  return !process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes("YOUR_GEMINI_API_KEY");
};

const generateStudyPlan = async (userGoals, subjects, weakAreas) => {
  if (isApiKeyMissing()) {
    console.warn("Using mock study plan: GEMINI_API_KEY is missing/invalid.");
    // Return a basic mock plan
    const today = new Date();
    return Array.from({ length: 7 }).map((_, i) => {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      return {
        date: date.toISOString().split('T')[0],
        tasks: subjects.map(s => ({
          name: `${s} Practice - Session ${i + 1}`,
          duration: Math.round(userGoals.dailyStudyHours / subjects.length),
          priority: i % 2 === 0 ? "High" : "Medium"
        }))
      };
    });
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      You are an expert AI Study Planner. 
      Generate a personalized study schedule for a student with the following goals:
      - Exam Date: ${userGoals.examDate}
      - Daily Study Hours: ${userGoals.dailyStudyHours}
      - Subjects: ${subjects.join(', ')}
      - Weak Areas: ${weakAreas.join(', ')}

      Provide the schedule in a JSON format as an array of objects, where each object represents a day.
      Each day should have a 'date' (YYYY-MM-DD) and an array of 'tasks'.
      Each task should have a 'name' (topic name), 'duration' (hours), and 'priority' (Low, Medium, High).
      
      Respond ONLY with the valid JSON.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Clean JSON if needed (sometimes LLMs wrap it in markdown)
    text = text.replace(/```json|```/g, "").trim();
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error("Failed to generate AI study plan");
  }
};

const getRecommendations = async (weakAreas, performanceData) => {
  if (isApiKeyMissing()) {
    console.warn("Using mock recommendations: GEMINI_API_KEY is missing/invalid.");
    return {
      recommendations: [
        { topic: "Core DSA (Mock)", reason: "Reviewing basic data structures builds a strong foundation.", resourceType: "Video", difficultyAdjustment: "Same" },
        { topic: "System Design (Mock)", reason: "Understanding architecture is key for senior roles.", resourceType: "Article", difficultyAdjustment: "Increase" },
        { topic: "Database Concepts (Mock)", reason: "Your recent performance in DBMS topics suggests a quick refresher.", resourceType: "Practice Problems", difficultyAdjustment: "Same" }
      ]
    };
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      As an expert learning coach, provide personalized recommendations for a student.
      
      STUDENT PROFILE:
      - Weak Areas: ${weakAreas.join(', ')}
      - Performance Data: ${JSON.stringify(performanceData)}
      
      INSTRUCTIONS:
      1. If the student has high confidence scores (above 80%) in their current subjects, recommend advanced topics or "increasing the difficulty" of their practice.
      2. If the student has weak areas (confidence below 50%), recommend specific foundational topics to revise and high-quality resource types (Videos, Articles, Practice Problems).
      3. If the student has a high study streak, suggest "challenge tasks" to maintain momentum.
      
      Respond in JSON format: { "recommendations": [{ "topic": string, "reason": string, "resourceType": string, "difficultyAdjustment": "Same" | "Increase" | "Decrease" }] }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    text = text.replace(/```json|```/g, "").trim();
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Recommendation Error:", error);
    throw new Error("Failed to generate AI recommendations");
  }
};

const chatWithAI = async (message) => {
  if (isApiKeyMissing()) {
    console.warn("Using mock chat response: GEMINI_API_KEY is missing/invalid.");
    return "I'm currently in Demo Mode. To enable full AI capabilities, please add a valid GEMINI_API_KEY to your .env file. How can I help you with your studies today?";
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const chat = model.startChat({
      history: [
        {
          role: "user",
          parts: [{ text: "You are a helpful study assistant. Help me with my study topics, explain concepts, and provide study tips." }],
        },
        {
          role: "model",
          parts: [{ text: "Hello! I'm your AI Study Assistant. How can I help you today?" }],
        },
      ],
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    throw new Error("Failed to connect to AI Assistant");
  }
};

const rescheduleWithAI = async (missedTasks, userGoals, remainingDays, endDate, dailyStudyHours) => {
  if (isApiKeyMissing()) {
    console.warn("Using mock rescheduling: GEMINI_API_KEY is missing/invalid.");
    const today = new Date();
    return Array.from({ length: Math.min(7, remainingDays) }).map((_, i) => {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      return {
        date: date.toISOString().split('T')[0],
        tasks: missedTasks.slice(0, 2).map(task => ({
          name: `Rescheduled: ${task}`,
          duration: Math.round(dailyStudyHours / 2),
          priority: "High"
        }))
      };
    });
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const today = new Date().toDateString();
    const prompt = `
      The student has missed the following tasks: ${missedTasks.join(', ')}.
      The original study goals were: ${userGoals}.
      There are ${remainingDays} days remaining until the target end date (${endDate.toDateString()}).
      The student can study ${dailyStudyHours} hours per day.
      
      Please regenerate a NEW study schedule starting from today (${today}) that incorporates these missed tasks into the remaining timeline.
      
      Provide the schedule in a JSON format as an array of objects, where each object represents a day.
      Each day should have a 'date' (YYYY-MM-DD) and an array of 'tasks'.
      Each task should have a 'name' (topic name), 'duration' (hours), and 'priority' (Low, Medium, High).
      
      Respond ONLY with the valid JSON.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    text = text.replace(/```json|```/g, "").trim();
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Reschedule Error:", error);
    throw new Error("Failed to reschedule with AI");
  }
};

module.exports = { generateStudyPlan, getRecommendations, chatWithAI, rescheduleWithAI };
