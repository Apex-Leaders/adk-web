import { AgentRunRequest } from '../models/AgentRunRequest';

let apiServerDomain: string | undefined;

async function getApiServerDomain(): Promise<string> {
  if (apiServerDomain) {
    return apiServerDomain;
  }
  try {
    const response = await fetch('/assets/config/runtime-config.json');
    const config = await response.json();
    apiServerDomain = config.backendUrl;
    return apiServerDomain!;
  } catch (error) {
    console.error('Error fetching runtime config:', error);
    throw error;
  }
}

export async function runSse(
  req: AgentRunRequest,
  onMessage: (data: any) => void,
  onError: (error: any) => void,
  onComplete: () => void
) {
  const url = `${await getApiServerDomain()}/run_sse`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify(req),
    });

    if (!response.body) {
      throw new Error('Response body is null');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let lastData = '';

    const read = async () => {
      try {
        const { done, value } = await reader.read();
        if (done) {
          onComplete();
          return;
        }
        const chunk = decoder.decode(value, { stream: true });
        lastData += chunk;
        const lines = lastData.split(/\r?\n/);
        for (let i = 0; i < lines.length - 1; i++) {
          const line = lines[i];
          if (line.startsWith('data:')) {
            const data = line.replace(/^data:\s*/, '');
            try {
              const jsonData = JSON.parse(data);
              onMessage(jsonData);
            } catch (e) {
              // Ignore incomplete JSON
            }
          }
        }
        lastData = lines[lines.length - 1];
        read();
      } catch (err) {
        onError(err);
      }
    };

    read();
  } catch (err) {
    onError(err);
  }
}

export async function listApps(): Promise<string[]> {
    const url = `${await getApiServerDomain()}/list-apps?relative_path=./`;
    const response = await fetch(url);
    return response.json();
}
