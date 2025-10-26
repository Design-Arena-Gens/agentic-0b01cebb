import OpenAI from 'openai';
import { z } from 'zod';
import type { ParsedEmail } from './emails';

const EmailSummarySchema = z.object({
  id: z.string(),
  subject: z.string(),
  from: z.string(),
  summary: z.string(),
  priority: z.enum(['low', 'medium', 'high']),
  actionItem: z.string().optional(),
});

const ResponseSchema = z.object({
  overallSummary: z.string(),
  emails: z.array(EmailSummarySchema),
  actionItems: z.array(z.string()),
});

type SummaryResponse = z.infer<typeof ResponseSchema>;

function buildPrompt(emails: ParsedEmail[]) {
  const items = emails
    .map((email, index) => {
      const safeBody =
        email.body.length > 4_000
          ? `${email.body.slice(0, 4_000)}…`
          : email.body || email.snippet;
      return [
        `Email ${index + 1}:`,
        `ID: ${email.id}`,
        `Subject: ${email.subject}`,
        `From: ${email.from}`,
        `Received: ${email.date}`,
        `Snippet: ${email.snippet}`,
        `Body: """${safeBody}"""`,
      ].join('\n');
    })
    .join('\n\n');

  return `You are an email assistant. Summarize each email individually and provide an overall digest.

For each email return:
- A concise summary focusing on key information, requests, or decisions.
- A priority level (low, medium, or high) based on urgency and relevance.
- An optional action item if something needs to be done.

Also provide:
- An overall summary highlighting the main themes.
- A list of consolidated action items ordered by urgency.

Input emails:

${items}`;
}

export async function summarizeEmails(
  emails: ParsedEmail[]
): Promise<SummaryResponse> {
  if (!emails.length) {
    return {
      overallSummary: 'No recent emails to summarize.',
      emails: [],
      actionItems: [],
    };
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured.');
  }

  const client = new OpenAI({ apiKey });
  const prompt = buildPrompt(emails);
  const model = process.env.OPENAI_MODEL ?? 'gpt-4o-mini';

  const completion = await client.chat.completions.create({
    model,
    temperature: 0.2,
    messages: [
      {
        role: 'system',
        content:
          'You are a focused email summarization assistant. Always produce valid JSON that matches the provided schema.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'email_digest',
        schema: {
          type: 'object',
          additionalProperties: false,
          required: ['overallSummary', 'emails', 'actionItems'],
          properties: {
            overallSummary: { type: 'string' },
            emails: {
              type: 'array',
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['id', 'subject', 'from', 'summary', 'priority'],
                properties: {
                  id: { type: 'string' },
                  subject: { type: 'string' },
                  from: { type: 'string' },
                  summary: { type: 'string' },
                  priority: {
                    type: 'string',
                    enum: ['low', 'medium', 'high'],
                  },
                  actionItem: { type: 'string' },
                },
              },
            },
            actionItems: {
              type: 'array',
              items: { type: 'string' },
            },
          },
        },
        strict: true,
      },
    },
  });

  const content = completion.choices[0]?.message?.content ?? '';
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(content);
  } catch {
    throw new Error('OpenAI did not return valid JSON.');
  }

  const parsed = ResponseSchema.safeParse(parsedJson);
  if (!parsed.success) {
    throw new Error('Failed to parse summary response from OpenAI.');
  }
  return parsed.data;
}
