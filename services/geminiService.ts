import { GoogleGenAI } from "@google/genai";
import { AttendanceRecord, User } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAttendanceInsights = async (
  records: AttendanceRecord[],
  users: User[]
): Promise<string> => {
  try {
    // Prepare a summary payload to avoid sending too much raw data
    const summary = users.map(user => {
      const userRecords = records.filter(r => r.userId === user.id);
      const total = userRecords.length;
      const present = userRecords.filter(r => r.status === 'Present').length;
      const late = userRecords.filter(r => r.status === 'Late').length;
      const absent = userRecords.filter(r => r.status === 'Absent').length;
      return {
        name: user.name,
        role: user.role,
        stats: { total, present, late, absent }
      };
    });

    const prompt = `
      Analyze the following attendance data for a company/school.
      Provide a professional executive summary (approx 150 words).
      Highlight:
      1. Overall attendance health.
      2. Any specific individuals with concerning absenteeism.
      3. One actionable recommendation for improvement.
      
      Format with clear headings in Markdown.

      Data:
      ${JSON.stringify(summary, null, 2)}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Unable to generate insights at this time.";
  } catch (error) {
    console.error("Error generating insights:", error);
    return "Error generating AI insights. Please check your API key and connection.";
  }
};
