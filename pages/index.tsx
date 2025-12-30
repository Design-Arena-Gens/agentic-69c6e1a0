import React from 'react';

export default function Home() {
  return (
    <div style={{
      maxWidth: '800px',
      margin: '0 auto',
      padding: '40px 20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
        📱 Telegram Social Media Poster
      </h1>

      <p style={{ fontSize: '1.2rem', color: '#666', marginBottom: '2rem' }}>
        Post to multiple social media platforms directly from Telegram
      </p>

      <div style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px', marginBottom: '2rem' }}>
        <h2 style={{ marginTop: 0 }}>🚀 Setup Instructions</h2>

        <h3>1. Create a Telegram Bot</h3>
        <ol>
          <li>Open Telegram and search for <code>@BotFather</code></li>
          <li>Send <code>/newbot</code> and follow the instructions</li>
          <li>Copy your bot token (looks like: <code>123456789:ABCdefGHIjklMNOpqrsTUVwxyz</code>)</li>
        </ol>

        <h3>2. Configure Environment Variables</h3>
        <p>Set these in your Vercel project settings:</p>
        <ul>
          <li><strong>TELEGRAM_BOT_TOKEN</strong> - Your Telegram bot token (required)</li>
        </ul>

        <p>Configure the platforms you want to use:</p>

        <h4>Twitter/X:</h4>
        <ul>
          <li><strong>TWITTER_BEARER_TOKEN</strong> - Get from developer.twitter.com</li>
        </ul>

        <h4>Mastodon:</h4>
        <ul>
          <li><strong>MASTODON_INSTANCE_URL</strong> - Your instance URL (e.g., https://mastodon.social)</li>
          <li><strong>MASTODON_ACCESS_TOKEN</strong> - Get from Settings → Development → New Application</li>
        </ul>

        <h4>LinkedIn:</h4>
        <ul>
          <li><strong>LINKEDIN_ACCESS_TOKEN</strong> - OAuth 2.0 access token</li>
          <li><strong>LINKEDIN_PERSON_ID</strong> - Your LinkedIn person ID</li>
        </ul>

        <h3>3. Set Up Webhook</h3>
        <p>Run this command (replace YOUR_BOT_TOKEN with your actual token):</p>
        <pre style={{ backgroundColor: '#333', color: '#fff', padding: '15px', borderRadius: '5px', overflow: 'auto' }}>
{`curl -X POST "https://api.telegram.org/botYOUR_BOT_TOKEN/setWebhook" \\
  -H "Content-Type: application/json" \\
  -d '{"url": "https://agentic-69c6e1a0.vercel.app/api/telegram-webhook"}'`}
        </pre>

        <h3>4. Start Using</h3>
        <ol>
          <li>Open your bot in Telegram</li>
          <li>Send <code>/start</code> to begin</li>
          <li>Send any text message to post it to your configured platforms</li>
        </ol>
      </div>

      <div style={{ backgroundColor: '#e3f2fd', padding: '20px', borderRadius: '8px', marginBottom: '2rem' }}>
        <h2 style={{ marginTop: 0 }}>💡 Features</h2>
        <ul>
          <li>Post to multiple platforms simultaneously</li>
          <li>Real-time status updates in Telegram</li>
          <li>Simple text-based interface</li>
          <li>No third-party automation services needed</li>
          <li>Supports Twitter/X, Mastodon, and LinkedIn</li>
        </ul>
      </div>

      <div style={{ backgroundColor: '#fff3e0', padding: '20px', borderRadius: '8px' }}>
        <h2 style={{ marginTop: 0 }}>🤖 Bot Commands</h2>
        <ul>
          <li><code>/start</code> - Initialize the bot</li>
          <li><code>/help</code> - Show help message</li>
          <li><code>/status</code> - Check which platforms are configured</li>
        </ul>
        <p>Any other message will be posted to your social media accounts!</p>
      </div>

      <footer style={{ marginTop: '3rem', textAlign: 'center', color: '#999' }}>
        <p>Built with Next.js and deployed on Vercel</p>
      </footer>
    </div>
  );
}
