const express = require('express');
const axios = require('axios');
const Application = require('../models/Application');
const auth = require('../middleware/auth');
const router = express.Router();

router.use(auth);

router.post('/match-score', async (req, res) => {
  try {
    const { applicationId, resumeText, jobDescription } = req.body;

    const prompt = `You are a resume-matching assistant. Compare this resume to this job description.
Return ONLY valid JSON in this exact format, nothing else:
{"score": <number 0-100>, "gaps": ["gap 1", "gap 2", "gap 3"]}

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}`;

    const groqRes = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
      },
      { headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` } }
    );

    const raw = groqRes.data.choices[0].message.content;
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const result = JSON.parse(cleaned);

    if (applicationId) {
      await Application.findOneAndUpdate(
        { _id: applicationId, user: req.userId },
        { matchScore: result.score }
      );
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'AI scoring failed', error: err.message });
  }
});

module.exports = router;