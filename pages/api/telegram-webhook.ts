import { NextApiRequest, NextApiResponse } from 'next';

interface TelegramMessage {
  message_id: number;
  from: {
    id: number;
    first_name: string;
  };
  chat: {
    id: number;
  };
  text?: string;
}

interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
}

async function sendTelegramMessage(chatId: number, text: string) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) return;

  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: text,
    }),
  });
}

async function postToTwitter(text: string) {
  const apiKey = process.env.TWITTER_API_KEY;
  const apiSecret = process.env.TWITTER_API_SECRET;
  const accessToken = process.env.TWITTER_ACCESS_TOKEN;
  const accessSecret = process.env.TWITTER_ACCESS_SECRET;

  if (!apiKey || !apiSecret || !accessToken || !accessSecret) {
    throw new Error('Twitter credentials not configured');
  }

  // Using Twitter API v2
  const response = await fetch('https://api.twitter.com/2/tweets', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.TWITTER_BEARER_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    throw new Error(`Twitter API error: ${response.statusText}`);
  }

  return await response.json();
}

async function postToMastodon(text: string) {
  const instanceUrl = process.env.MASTODON_INSTANCE_URL;
  const accessToken = process.env.MASTODON_ACCESS_TOKEN;

  if (!instanceUrl || !accessToken) {
    throw new Error('Mastodon credentials not configured');
  }

  const response = await fetch(`${instanceUrl}/api/v1/statuses`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status: text }),
  });

  if (!response.ok) {
    throw new Error(`Mastodon API error: ${response.statusText}`);
  }

  return await response.json();
}

async function postToLinkedIn(text: string) {
  const accessToken = process.env.LINKEDIN_ACCESS_TOKEN;
  const personId = process.env.LINKEDIN_PERSON_ID;

  if (!accessToken || !personId) {
    throw new Error('LinkedIn credentials not configured');
  }

  const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0',
    },
    body: JSON.stringify({
      author: `urn:li:person:${personId}`,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: {
            text: text,
          },
          shareMediaCategory: 'NONE',
        },
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`LinkedIn API error: ${response.statusText}`);
  }

  return await response.json();
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const update: TelegramUpdate = req.body;

    if (!update.message || !update.message.text) {
      return res.status(200).json({ ok: true });
    }

    const chatId = update.message.chat.id;
    const text = update.message.text;

    // Check if it's a command
    if (text.startsWith('/start')) {
      await sendTelegramMessage(
        chatId,
        '👋 Welcome! Send me any text and I\'ll post it to your configured social media accounts.\n\n' +
        'Commands:\n' +
        '/help - Show this message\n' +
        '/status - Check configured platforms'
      );
      return res.status(200).json({ ok: true });
    }

    if (text.startsWith('/help')) {
      await sendTelegramMessage(
        chatId,
        '📝 How to use:\n\n' +
        '1. Simply send me any text message\n' +
        '2. I\'ll post it to all configured social media platforms\n' +
        '3. You\'ll receive a confirmation for each platform\n\n' +
        'Supported platforms:\n' +
        '• Twitter/X\n' +
        '• Mastodon\n' +
        '• LinkedIn\n\n' +
        'Configure platforms via environment variables.'
      );
      return res.status(200).json({ ok: true });
    }

    if (text.startsWith('/status')) {
      const platforms = [];
      if (process.env.TWITTER_BEARER_TOKEN) platforms.push('✅ Twitter/X');
      else platforms.push('❌ Twitter/X');

      if (process.env.MASTODON_ACCESS_TOKEN) platforms.push('✅ Mastodon');
      else platforms.push('❌ Mastodon');

      if (process.env.LINKEDIN_ACCESS_TOKEN) platforms.push('✅ LinkedIn');
      else platforms.push('❌ LinkedIn');

      await sendTelegramMessage(
        chatId,
        '📊 Platform Status:\n\n' + platforms.join('\n')
      );
      return res.status(200).json({ ok: true });
    }

    // If it's not a command, post to social media
    await sendTelegramMessage(chatId, '⏳ Posting to social media...');

    const results = [];
    let errors = [];

    // Try posting to all configured platforms
    if (process.env.TWITTER_BEARER_TOKEN) {
      try {
        await postToTwitter(text);
        results.push('✅ Posted to Twitter/X');
      } catch (error) {
        errors.push(`❌ Twitter/X: ${(error as Error).message}`);
      }
    }

    if (process.env.MASTODON_ACCESS_TOKEN && process.env.MASTODON_INSTANCE_URL) {
      try {
        await postToMastodon(text);
        results.push('✅ Posted to Mastodon');
      } catch (error) {
        errors.push(`❌ Mastodon: ${(error as Error).message}`);
      }
    }

    if (process.env.LINKEDIN_ACCESS_TOKEN && process.env.LINKEDIN_PERSON_ID) {
      try {
        await postToLinkedIn(text);
        results.push('✅ Posted to LinkedIn');
      } catch (error) {
        errors.push(`❌ LinkedIn: ${(error as Error).message}`);
      }
    }

    if (results.length === 0 && errors.length === 0) {
      await sendTelegramMessage(
        chatId,
        '⚠️ No social media platforms configured. Please set up your API credentials in environment variables.'
      );
    } else {
      const message = [...results, ...errors].join('\n');
      await sendTelegramMessage(chatId, message);
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
