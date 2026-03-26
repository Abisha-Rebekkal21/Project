const { GoogleGenerativeAI } = require("@google/generative-ai");
const dotenv = require('dotenv');

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "dummy-key");

const generateStudyPlan = async (userGoals, subjects, weakAreas) => {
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
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      Based on the student's weak areas: ${weakAreas.join(', ')}
      and recent performance: ${JSON.stringify(performanceData)}
      
      Recommend 3-5 specific topics to focus on and types of resources (Videos, Articles, Practice Problems) that would help most.
      Respond in JSON format: { "recommendations": [{ "topic": string, "reason": string, "resourceType": string }] }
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

module.exports = { generateStudyPlan, getRecommendations };
