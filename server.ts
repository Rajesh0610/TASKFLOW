import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// ==========================================
// AI Gateway: xAI Grok (Primary) & Gemini
// ==========================================
const GROK_MODEL = process.env.GROK_MODEL || 'grok-2-latest';
const GROK_API_URL = 'https://api.x.ai/v1/chat/completions';

// Initialize Gemini SDK with telemetry header
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not defined.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "MOCK_KEY",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

const ai = getGeminiClient();

// Resilient JSON extractor
function safeJSONParse(text: string): any {
  if (!text) return {};
  const cleaned = text.trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    const match = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch (inner) {
        // pass
      }
    }
    console.error("[JSON Parse Error] Raw text was:", text);
    throw new Error(`Failed to parse AI output as JSON: ${cleaned.slice(0, 120)}...`);
  }
}

interface AICompletionOptions {
  systemPrompt?: string;
  userPrompt: string;
  chatHistory?: { role: string; text: string }[];
  isJson?: boolean;
}

// xAI Grok direct caller (OpenAI-compatible protocol)
async function callGrokAI(options: AICompletionOptions, apiKey: string): Promise<string> {
  const messages: Array<{ role: string; content: string }> = [];

  if (options.systemPrompt) {
    messages.push({
      role: 'system',
      content: options.isJson
        ? `${options.systemPrompt}\n\nCRITICAL INSTRUCTION: Respond strictly with a single valid JSON object or array. Do NOT wrap with markdown backticks or add any explanations.`
        : options.systemPrompt
    });
  }

  if (options.chatHistory && options.chatHistory.length > 0) {
    for (const msg of options.chatHistory) {
      messages.push({
        role: msg.role === 'model' || msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.text
      });
    }
  }

  messages.push({
    role: 'user',
    content: options.isJson
      ? `${options.userPrompt}\n\nRespond with strict, valid JSON only.`
      : options.userPrompt
  });

  const payload: any = {
    model: GROK_MODEL,
    messages: messages,
    temperature: 0.2,
    stream: false,
  };

  if (options.isJson) {
    payload.response_format = { type: 'json_object' };
  }

  const response = await fetch(GROK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`xAI Grok API HTTP ${response.status}: ${errText}`);
  }

  const data: any = await response.json();
  const raw = data.choices?.[0]?.message?.content || '{}';
  return raw.trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();
}

// Google Gemini fallback caller
async function callGeminiAI(options: AICompletionOptions): Promise<string> {
  if (options.chatHistory && options.chatHistory.length > 0) {
    const chatParts: any[] = [];
    for (const msg of options.chatHistory) {
      chatParts.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      });
    }
    chatParts.push({ role: 'user', parts: [{ text: options.userPrompt }] });

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: chatParts,
      config: options.systemPrompt ? { systemInstruction: options.systemPrompt } : undefined
    });
    return response.text || '';
  }

  const prompt = options.systemPrompt 
    ? `${options.systemPrompt}\n\nTask Details:\n${options.userPrompt}`
    : options.userPrompt;

  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: prompt,
    config: options.isJson ? { responseMimeType: 'application/json' } : undefined
  });

  const raw = response.text || '{}';
  return raw.trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();
}

// Unified Execution Gateway
async function executeAICompletion(options: AICompletionOptions): Promise<string> {
  const currentGrokKey = process.env.GROK_API_KEY || process.env.XAI_API_KEY;
  const preferred = (process.env.AI_PROVIDER || (currentGrokKey ? 'grok' : 'gemini')).toLowerCase();

  if (currentGrokKey || preferred === 'grok') {
    if (currentGrokKey) {
      try {
        console.log(`[AI Engine] Routing request to xAI Grok (${GROK_MODEL})...`);
        return await callGrokAI(options, currentGrokKey);
      } catch (err: any) {
        console.warn(`[AI Engine] Grok request failed (${err.message}). Falling back to Gemini...`);
        if (process.env.GEMINI_API_KEY) {
          return await callGeminiAI(options);
        }
        throw err;
      }
    } else {
      console.warn("[AI Engine] GROK_API_KEY not set in environment. Falling back to Gemini API.");
    }
  }

  console.log('[AI Engine] Routing request to Gemini (gemini-3.8-flash)...');
  return await callGeminiAI(options);
}

// 0. AI Provider Status Endpoint
app.get('/api/ai/provider-status', (req, res) => {
  const hasGrokKey = Boolean(process.env.GROK_API_KEY || process.env.XAI_API_KEY);
  const provider = (process.env.AI_PROVIDER || (hasGrokKey ? 'grok' : 'gemini')).toLowerCase();
  res.json({
    activeProvider: hasGrokKey || provider === 'grok' ? 'grok' : 'gemini',
    activeModel: hasGrokKey || provider === 'grok' ? (process.env.GROK_MODEL || 'grok-2-latest') : 'gemini-3.8-flash',
    isGrokConfigured: hasGrokKey,
    isGeminiConfigured: Boolean(process.env.GEMINI_API_KEY)
  });
});

// ==========================================
// 1. Smart Task Assignment Agent Endpoint
// ==========================================
app.post('/api/agents/assign', async (req, res) => {
  const { task, employees, tasks = [] } = req.body;
  if (!task || !employees || employees.length === 0) {
    return res.status(400).json({ error: 'Task and Employees list are required for analysis.' });
  }

  try {
    // Calculate performance metrics for each employee from the current tasks state
    const employeesWithPerformance = employees.map((emp: any) => {
      const assignedTasks = tasks.filter((t: any) => t.assigneeId === emp.id);
      const completedTasks = assignedTasks.filter((t: any) => t.status === 'done');
      const inProgressTasks = assignedTasks.filter((t: any) => t.status === 'in_progress');
      const criticalOrHighCompleted = completedTasks.filter((t: any) => t.priority === 'high' || t.priority === 'critical');
      
      // Calculate delay rates or overdue tasks
      const now = new Date();
      const overdueTasksCount = assignedTasks.filter((t: any) => {
        if (t.status === 'done') return false;
        if (!t.dueDate) return false;
        return new Date(t.dueDate) < now;
      }).length;

      // Assess raw productivity score: more completed tasks, fewer overdue tasks, and high-priority accomplishment
      let productivityScore = 70; // baseline
      productivityScore += completedTasks.length * 8;
      productivityScore += criticalOrHighCompleted.length * 5;
      productivityScore -= overdueTasksCount * 12;
      productivityScore -= (assignedTasks.length - completedTasks.length) * 2; // load penalty
      productivityScore = Math.max(10, Math.min(100, productivityScore));

      let rating = 'Standard Performer';
      if (productivityScore >= 90) rating = 'Outstanding High-Performer (Delivers quickly with high precision)';
      else if (productivityScore >= 75) rating = 'Strong Performer (Consistent on-time deliveries)';
      else if (productivityScore < 50) rating = 'Needs Attention (Currently lagging or over-burdened)';

      return {
        id: emp.id,
        name: emp.name,
        role: emp.role,
        skills: emp.skills,
        performanceMetrics: {
          totalCompleted: completedTasks.length,
          currentlyActive: assignedTasks.length - completedTasks.length,
          overdueCount: overdueTasksCount,
          calculatedProductivityScore: productivityScore,
          performanceRating: rating
        }
      };
    });

    const prompt = `
      You are a Smart Task Assignment Agent. Your objective is to automatically assign a task to the absolute best employee based on skills matching, current workload, and especially their EMPLOYEE JOB PERFORMANCE.
      
      Task Details to Assign:
      - Title: "${task.title}"
      - Description: "${task.description || 'No description provided'}"
      - Category: "${task.category}"
      - Priority: "${task.priority}"
      - Due Date: "${task.dueDate || 'No due date'}"
      
      Employees available (with calculated real-time JOB PERFORMANCE METRICS):
      ${JSON.stringify(employeesWithPerformance, null, 2)}
      
      Instructions:
      1. Carefully match the employee skills with the task details and category.
      2. Factor in their Job Performance. Prioritize high-performing employees with a proven track record (calculatedProductivityScore and performanceRating) who have the capacity to deliver on time.
      3. For critical or high priority tasks, favor high performance or qualified managers if employees are lagging. Avoid assigning to employees labeled 'Needs Attention' unless they are the only ones with the required skill set.
      4. Automatically pick the single best employee's ID.
      5. Provide a confidence score (0-100) and a comprehensive explanation explaining why this specific employee was selected, referencing their specific job performance metrics and skill set alignment.
    `;

    const raw = await executeAICompletion({
      systemPrompt: 'You are an intelligent Task Assignment Officer. Evaluate the task and return a JSON object with keys: recommendedEmployeeId (string), confidenceScore (integer 0-100), and explanation (detailed string).',
      userPrompt: prompt,
      isJson: true
    });

    const result = safeJSONParse(raw);
    res.json(result);
  } catch (error: any) {
    console.error("Task assignment agent error:", error);
    res.status(500).json({ error: error.message || 'AI Agent failed to calculate assignment.' });
  }
});

// ==========================================
// 2. Deadline Prediction Agent Endpoint
// ==========================================
app.post('/api/agents/predict-deadline', async (req, res) => {
  const { task, tasks = [] } = req.body;
  if (!task) {
    return res.status(400).json({ error: 'Task data is required.' });
  }

  try {
    // Extract previous project timings (completed tasks list)
    const historicalCompletedTasks = tasks
      .filter((t: any) => t.status === 'done')
      .map((t: any) => ({
        title: t.title,
        category: t.category,
        priority: t.priority,
        createdDate: t.createdAt,
        dueDate: t.dueDate,
        subtasksCount: t.subtasks ? t.subtasks.length : 0
      }));

    const prompt = `
      You are a Deadline Prediction Agent. Analyze the given task and predict whether it is at risk of being delayed.
      Your analysis MUST be based on the team's PREVIOUS PROJECT TIMING (completed tasks history) provided below.
      
      Target Task Details:
      - Title: "${task.title}"
      - Description: "${task.description || 'No description'}"
      - Priority: "${task.priority}"
      - Category: "${task.category}"
      - Due Date: "${task.dueDate || 'No due date'}"
      - Subtasks Count: ${task.subtasks ? task.subtasks.length : 0}
      - Completed Subtasks Count: ${task.subtasks ? task.subtasks.filter((s: any) => s.completed).length : 0}
      
      Previous Completed Project Tasks (Empirical Timing Benchmarks):
      ${JSON.stringify(historicalCompletedTasks, null, 2)}
      
      Instructions:
      1. Review how long tasks of similar categories or priorities took to complete in previous projects.
      2. Predict whether the target task will be delayed based on these empirical timing benchmarks.
      3. Calculate a delay risk percentage (0 to 100).
      4. Suggest a realistic alternative deadline if the current one is at risk, or confirm it is "On track" if the timeline aligns with historical speeds.
      5. Recommend 3 concrete preventive actions based on past project trends to mitigate the delay.
    `;

    const raw = await executeAICompletion({
      systemPrompt: 'You are a Deadline Prediction Specialist. Analyze the empirical timing benchmarks and return a JSON object with keys: delayRiskPercent (integer 0-100), isRiskHigh (boolean), suggestedNewDeadline (string), and preventiveActions (array of strings).',
      userPrompt: prompt,
      isJson: true
    });

    const result = safeJSONParse(raw);
    res.json(result);
  } catch (error: any) {
    console.error("Deadline predictor agent error:", error);
    res.status(500).json({ error: error.message || 'AI Agent failed to predict deadline risk.' });
  }
});

// ==========================================
// 3. Workload Balancing Agent Endpoint
// ==========================================
app.post('/api/agents/balance-workload', async (req, res) => {
  const { tasks, employees } = req.body;
  if (!tasks || !employees) {
    return res.status(400).json({ error: 'Tasks and Employees are required for balancing.' });
  }

  try {
    const prompt = `
      You are a Workload Balancing Agent. Your goal is to detect overloaded employees, find underutilized employees, and recommend smart task redistributions.
      
      Active Tasks List:
      ${JSON.stringify(tasks, null, 2)}
      
      Employees List:
      ${JSON.stringify(employees, null, 2)}
      
      Instructions:
      1. Identify employees assigned to too many tasks (especially high or critical priority tasks) - designate them as overloaded.
      2. Identify employees with few or no tasks - designate them as underutilized.
      3. Formulate specific redistribution recommendations to transfer one or more tasks from an overloaded employee to a suitable underutilized employee.
    `;

    const raw = await executeAICompletion({
      systemPrompt: 'You are a Workload Balancing Agent. Detect overloaded and underutilized employees and return valid JSON with keys: overloadedEmployeeIds (array of strings), underutilizedEmployeeIds (array of strings), and recommendations (array of objects with taskId, taskTitle, originalAssigneeId, recommendedAssigneeId, reason).',
      userPrompt: prompt,
      isJson: true
    });

    const result = safeJSONParse(raw);
    res.json(result);
  } catch (error: any) {
    console.error("Workload balancing agent error:", error);
    res.status(500).json({ error: error.message || 'AI Agent failed to calculate workload balance.' });
  }
});

// ==========================================
// 4. Priority Recommendation Agent Endpoint
// ==========================================
app.post('/api/agents/recommend-priority', async (req, res) => {
  const { title, description, dueDate } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'Task title is required.' });
  }

  try {
    const prompt = `
      You are a Priority Recommendation Agent. Your objective is to automatically classify tasks as Low, Medium, High, or Critical.
      
      Analyze the task parameters below:
      - Title: "${title}"
      - Description: "${description || 'No description'}"
      - Due Date: "${dueDate || 'No due date'}"
      
      Instructions:
      - Use contextual language cues, urgency, and timing to decide the classification.
      - Return a recommended priority of exactly "low", "medium", "high", or "critical".
      - Provide a logical reasoning explanation.
    `;

    const raw = await executeAICompletion({
      systemPrompt: 'You are a Priority Recommendation Agent. Classify tasks and return valid JSON with keys: recommendedPriority (strictly "low", "medium", "high", or "critical") and reasoning (string).',
      userPrompt: prompt,
      isJson: true
    });

    const result = safeJSONParse(raw);
    res.json(result);
  } catch (error: any) {
    console.error("Priority agent error:", error);
    res.status(500).json({ error: error.message || 'AI Agent failed to analyze priority.' });
  }
});

// ==========================================
// 5. AI Project Assistant (Chatbot) Endpoint
// ==========================================
app.post('/api/agents/chatbot', async (req, res) => {
  const { query, tasks, employees, chatHistory } = req.body;
  if (!query) {
    return res.status(400).json({ error: 'User query is required.' });
  }

  try {
    const systemInstruction = `
      You are the "TaskFlow AI Project Assistant", a professional enterprise-grade Project Management Officer (PMO) chatbot.
      Your goal is to answer queries using the project database context supplied below. Do not make up facts.
      
      PROJECT CONTEXT:
      - Active Tasks list: ${JSON.stringify(tasks, null, 2)}
      - Employees list: ${JSON.stringify(employees, null, 2)}
      
      Be objective, direct, helpful, and speak in a friendly yet professional corporate tone. Use beautiful Markdown styling (like bold terms, lists, and small tables) in your answer to make it highly readable and scannable!
    `;

    const responseText = await executeAICompletion({
      systemPrompt: systemInstruction,
      userPrompt: query,
      chatHistory: chatHistory && Array.isArray(chatHistory)
        ? chatHistory.map((m: any) => ({ role: m.sender === 'user' ? 'user' : 'assistant', text: m.text }))
        : [],
      isJson: false
    });

    res.json({ response: responseText || "I was unable to analyze the data. Please try again." });
  } catch (error: any) {
    console.error("Chatbot agent error:", error);
    res.status(500).json({ error: error.message || 'AI Chatbot failed to respond.' });
  }
});

// ==========================================
// 6. Progress Summary Agent Endpoint
// ==========================================
app.post('/api/agents/progress-summary', async (req, res) => {
  const { tasks, employees } = req.body;
  if (!tasks || !employees) {
    return res.status(400).json({ error: 'Tasks and Employees list are required.' });
  }

  try {
    const prompt = `
      You are a Progress Summary Agent. Summarize the team's progress based on active tasks and employees context.
      
      Tasks list:
      ${JSON.stringify(tasks, null, 2)}
      
      Employees list:
      ${JSON.stringify(employees, null, 2)}
      
      Instructions:
      1. Provide a beautiful executive summary of current accomplishments.
      2. Analyze team members' performance based on completed vs pending tasks.
      3. Evaluate the productivity score (out of 100) of different departments.
    `;

    const raw = await executeAICompletion({
      systemPrompt: 'You are an Executive Progress Summary Agent. Summarize the team progress and return valid JSON with keys: executiveSummary (string), completedCount (integer), pendingCount (integer), delayedCount (integer), teamPerformance (array of objects with employeeId, employeeName, notes), and departmentProductivity (array of objects with departmentId, departmentName, score, comment).',
      userPrompt: prompt,
      isJson: true
    });

    const result = safeJSONParse(raw);
    res.json(result);
  } catch (error: any) {
    console.error("Progress summary agent error:", error);
    res.status(500).json({ error: error.message || 'AI Agent failed to compile progress summary.' });
  }
});

// ==========================================
// 7. Risk Analysis Agent Endpoint
// ==========================================
app.post('/api/agents/risk-analysis', async (req, res) => {
  const { tasks, employees } = req.body;
  if (!tasks || !employees) {
    return res.status(400).json({ error: 'Tasks and Employees list are required.' });
  }

  try {
    const prompt = `
      You are a Risk Analysis Agent. Your task is to identify and predict delayed projects, employee overload, missed deadlines, or resource shortages.
      
      Tasks:
      ${JSON.stringify(tasks, null, 2)}
      
      Employees:
      ${JSON.stringify(employees, null, 2)}
      
      Instructions:
      1. Evaluate general workspace risk and assign a unified Risk Score (0-100).
      2. Produce warning logs. Each warning has a level ('info', 'warning', or 'danger'), a title, and a descriptive message.
      3. Identify potential resource shortages or bottlenecks.
    `;

    const raw = await executeAICompletion({
      systemPrompt: 'You are a Risk Analysis Agent. Evaluate workspace risks and return valid JSON with keys: riskScore (integer 0-100), warnings (array of objects with level: "info"|"warning"|"danger", title: string, message: string), and resourceShortages (array of strings).',
      userPrompt: prompt,
      isJson: true
    });

    const result = safeJSONParse(raw);
    res.json(result);
  } catch (error: any) {
    console.error("Risk analysis agent error:", error);
    res.status(500).json({ error: error.message || 'AI Agent failed to complete risk analysis.' });
  }
});


// ==========================================
// 8. User Authentication & Registration Engine
// ==========================================

// 8a. User Login Request (Direct Password-based Login)
app.post('/api/auth/login', async (req, res) => {
  const { email, password, employees = [] } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and Password are required.' });
  }

  // Find employee matching credentials
  const employee = employees.find((emp: any) => emp.email.toLowerCase() === email.toLowerCase());

  if (!employee) {
    return res.status(401).json({ error: 'No account found with this email in the organization roster.' });
  }

  // Validate password
  const expectedPassword = employee.password || 'password';
  if (password !== expectedPassword) {
    return res.status(401).json({ error: 'Incorrect password. Please verify your credentials.' });
  }

  res.json({
    success: true,
    user: {
      id: employee.id,
      name: employee.name,
      email: employee.email,
      role: employee.role,
      departmentId: employee.departmentId,
      skills: employee.skills,
      avatar: employee.avatar
    }
  });
});

// 8b. User Registration Request (Direct Registration)
app.post('/api/auth/register-request', async (req, res) => {
  const { name, email, password, role, departmentId, skills, avatar, employees = [] } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, Email, and Password are required.' });
  }

  // Check if account already exists
  const exists = employees.some((emp: any) => emp.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.status(400).json({ error: 'An account with this email already exists.' });
  }

  // Create complete user object
  const newUser = {
    id: `emp-${Date.now()}`,
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password: password.trim(),
    role: role || 'employee',
    departmentId: departmentId || 'dept-eng',
    skills: skills || [],
    avatar: avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name.trim())}`
  };

  res.json({
    success: true,
    user: newUser
  });
});


// 8c. Serve Printable PDF Interview Guide
app.get(['/interview-guide', '/interview-guide.html'], (req, res) => {
  res.sendFile(path.join(process.cwd(), 'public', 'interview-guide.html'));
});

// ==========================================
// Vite Dev Server Middleware & Build Setup
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[TaskFlow Server] Booted successfully on http://localhost:${PORT}`);
  });
}

startServer();
