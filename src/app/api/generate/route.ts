import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

function getOpenAI() {
  return new OpenAI({
    baseURL: "https://api.deepseek.com/v1",
    apiKey: process.env.OPENAI_API_KEY,
  });
}

export async function POST(req: NextRequest) {
  try {
    const { studentName, grade, subjects, strengths, areasForGrowth, behavior, attendance, teacherName } = await req.json();

    const prompt = `You are an experienced classroom teacher writing a professional parent-teacher conference report. Generate a warm, constructive, and detailed conference report for the following student:

**Student Information:**
- Student Name: ${studentName}
- Grade: ${grade}
- Subjects: ${subjects}
- Teacher: ${teacherName || "Teacher"}
- Strengths: ${strengths}
- Areas for Growth: ${areasForGrowth}
- Behavior Notes: ${behavior || "No significant concerns"}
- Attendance: ${attendance || "Regular attendance"}

Please generate a comprehensive conference report:

# 📋 PARENT-TEACHER CONFERENCE REPORT

## Student Information
| Field | Details |
|-------|---------|
| Student Name | ${studentName} |
| Grade Level | ${grade} |
| Teacher | ${teacherName || "Classroom Teacher"} |
| Conference Date | [Date of Conference] |
| Subjects Discussed | ${subjects} |

---

## 1. ACADEMIC PROGRESS SUMMARY

### Overall Performance Overview
${studentName} is currently performing ${grade.includes("K") || grade.includes("1") || grade.includes("2") ? "at a level that shows steady growth in foundational skills" : "across their subjects with notable strengths and areas to develop"}. This report highlights their progress, achievements, and opportunities for continued growth.

### Subject-by-Subject Progress

**${subjects?.split(",")[0]?.trim() || "Core Subjects"}:**
[Description of performance in primary subject, including specific examples of work, assessments, and progress]

**${subjects?.split(",")[1]?.trim() || "Additional Subjects"}:**
[Description of performance in secondary subjects]

**${subjects?.split(",")[2]?.trim() ? subjects.split(",")[2].trim() : "Other Subjects"}:**
[Description of other subject areas]

---

## 2. STUDENT STRENGTHS 🟢

Based on classroom observations, assessments, and participation, ${studentName} demonstrates the following strengths:

### Academic Strengths
- **${strengths?.split(",")[0]?.trim() || "Strong content knowledge"}**
- **${strengths?.split(",")[1]?.trim() || "Good effort and persistence"}**
- **${strengths?.split(",")[2]?.trim() || "Positive classroom participation"}**

### Social-Emotional Strengths
- [Positive peer relationships]
- [Demonstrates responsibility]
- [Shows curiosity and engagement]

### Specific Examples
> *"A moment that exemplifies ${studentName}&apos;s strength in ${strengths?.split(",")[0]?.trim() || "this area"} was when..."* [Specific classroom example]

---

## 3. AREAS FOR GROWTH & OPPORTUNITIES 🔡

### Priority Growth Areas
1. **${areasForGrowth?.split(",")[0]?.trim() || "Reading comprehension"}** — ${studentName} would benefit from additional support in this area. Strategies include...
2. **${areasForGrowth?.split(",")[1]?.trim() || "Mathematical problem-solving"}** — With targeted practice, significant improvement is expected.
3. **${areasForGrowth?.split(",")[2]?.trim() || "Written expression"}** — Building confidence in this area will support overall academic growth.

### How We Are Addressing These Areas in Class
- [Specific classroom strategies and interventions]
- [Small group instruction]
- [Differentiated assignments]

### Recommended Support Strategies for Home
1. [Specific activity or approach parents can use at home]
2. [Resource recommendation]
3. [Daily/weekly habit suggestion]

---

## 4. BEHAVIOR & CLASSROOM CONDUCT

### Overall Conduct
${behavior?.toLowerCase().includes("excellent") || behavior?.toLowerCase().includes("great") || behavior?.toLowerCase().includes("positive") 
  ? `${studentName} is a pleasure to have in class. They consistently demonstrate positive behavior and treat peers and adults with respect.` 
  : behavior?.toLowerCase().includes("concern")
    ? `${studentName} has shown some behavioral challenges that we are working together to address. We are implementing the following strategies...`
    : `${studentName}&apos;s behavior in class is generally appropriate. There are moments of excellent conduct and occasional areas where growth is being encouraged.`}

### Behavioral Observations
- ${behavior?.split(",")[0] || "Positive interactions with classmates"}
- ${behavior?.split(",")[1] || "Follows classroom routines and expectations"}
- ${behavior?.split(",")[2] || "Engages positively during group work"}

### Support Plan for Behavior
[If applicable: Specific behavioral goals and strategies]

---

## 5. ATTENDANCE & PUNCTUALITY

### Attendance Summary
| Metric | Status |
|--------|--------|
| Current Attendance | ${attendance} |
| Tardies | [Number if applicable] |
| Excused vs Unexcused | [Breakdown] |

### Impact on Learning
Regular attendance is essential for academic success. ${attendance?.toLowerCase().includes("excellent") || attendance?.toLowerCase().includes("great")
  ? `${studentName}&apos;s consistent attendance has directly contributed to their academic progress.`
  : `We have noticed that ${attendance?.includes("improving") ? "attendance has been improving recently, which is encouraging" : "missed instructional time has affected learning in some areas"}. We encourage families to maintain consistent attendance schedules.`}

---

## 6. RECOMMENDED GOALS FOR THE [SEMESTER/TERM]

### Short-Term Goals (Next 6 Weeks)
1. **[Specific, measurable academic goal #1]**
2. **[Specific, measurable behavioral/social goal #2]**
3. **[Specific, measurable skill development goal #3]**

### Long-Term Goals (End of Year)
1. **[Grade-level proficiency goal]**
2. **[Independence/self-direction goal]**
3. **[Social-emotional development goal]**

---

## 7. PARENT ACTION ITEMS & HOME-SCHOOL PARTNERSHIP

### What Parents Can Do at Home
| Strategy | How to Implement | Frequency |
|----------|-----------------|-----------|
| [Reading together/discussing] | [Specific approach] | [Daily/Weekly] |
| [Math practice] | [Specific activity] | [Daily] |
| [Homework check-in] | [Reviewing agenda/homework folder] | [Daily] |
| [Encouraging independence] | [Letting child struggle productively] | [Ongoing] |

### Communication Preferences
- Preferred contact method: [Email/phone/notes]
- Best time to reach: [Time]
- Parent portal access: [Recommend checking regularly]

### Upcoming Important Dates
- [Test/project dates]
- [School events]
- [Next progress report date]

---

## 8. CONFERENCE NOTES & DISCUSSION SUMMARY

*Space for notes taken during the conference conversation:*

**Topics Discussed:**
1. [Topic 1]
2. [Topic 2]
3. [Topic 3]

**Parent Questions/Concerns:**
-

**Teacher Responses:**
-

**Agreements Made:**
- [Agreement 1]
- [Agreement 2]

---

## 9. SIGNATURES & ACKNOWLEDGMENT

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Teacher | ${teacherName || ""} | _________________ | _________ |
| Parent/Guardian | | _________________ | _________ |
| Parent/Guardian | | _________________ | _________ |

---

*This report was prepared to support open communication between home and school. Please contact the teacher with any questions or concerns.*

---
*This conference report was generated by AI. Review and personalize before the conference.*`;

    const openai = getOpenAI();
    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 4500,
    });

    const content = completion.choices[0]?.message?.content || "No response generated.";
    return NextResponse.json({ result: content });
  } catch (error: unknown) {
    console.error("Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
