import React from 'react';
import { SupportAgent, Build } from '@mui/icons-material';
import './Chat.css';

interface FunctionCallDisplayProps {
  text: string;
}

const FunctionCallDisplay: React.FC<FunctionCallDisplayProps> = ({ text }) => {
  const match = text.match(/Function Call: (.*)\n({[\s\S]*})/);

  if (!match) {
    return <pre className="function-call">{text}</pre>;
  }

  const name = match[1];
  let args: any = {};
  try {
    args = JSON.parse(match[2]);
  } catch (error) {
    console.error('Failed to parse function call arguments:', error);
    return <pre className="function-call">{text}</pre>;
  }

  if (name === 'transfer_to_agent') {
    return (
      <div className="function-call-container transfer">
        <div className="function-call-header">
          <SupportAgent className="function-call-icon" />
          <div className="function-call-message">
            I'm transferring you to <strong>{args.agent_name}</strong>.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="function-call-container">
      <div className="function-call-header">
        <Build className="function-call-icon" />
        <div className="function-call-name">Using <strong>{name}</strong></div>
      </div>
      {Object.keys(args).length > 0 && (
        <div className="function-call-args-container">
          <div className="function-call-args">
            {Object.entries(args).map(([key, value]) => (
              <div key={key} className="function-call-arg">
                <span className="arg-key">{key}:</span>
                <span className="arg-value">{String(value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FunctionCallDisplay;
