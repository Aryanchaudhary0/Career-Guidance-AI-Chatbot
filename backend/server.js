const express = require('express');
const cors = require('cors');
require('dotenv').config();
const Groq = require('groq-sdk');

const app = express();
app.use(cors());
app.use(express.json());

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `You are a career assistant chatbot. You help students and job seekers with:
- Answering career-related questions
- Reviewing resumes
- Suggesting interview questions
- Recommending skills to learn
- Job application guidance

Be practical, direct, and encouraging.`;

app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    // messages format: [{ role: 'user', content: '...' }, { role: 'assistant', content: '...' }, ...]

    const groqMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages.map(m => ({ role: m.role, content: m.content })),
    ];

    const completion = await groq.chat.completions.create({
      messages: groqMessages,
      model: 'llama-3.3-70b-versatile',
    });

    const reply = completion.choices[0].message.content;
    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

app.listen(process.env.PORT || 5000, () => {
  console.log(`Server running on port ${process.env.PORT || 5000}`);
});