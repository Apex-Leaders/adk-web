import React from 'react';
import { SupportAgent, Build, CheckCircle } from '@mui/icons-material';
import CircularProgress from '@mui/material/CircularProgress';
import { FunctionCall, FunctionResponse } from '../models/types';
import './Chat.css';

interface FunctionCallDisplayProps {
  functionCall?: FunctionCall;
  functionResponse?: FunctionResponse;
  status?: 'in progress' | 'done';
}

const FunctionCallDisplay: React.FC<FunctionCallDisplayProps> = ({
  functionCall,
  functionResponse,
  status,
}) => {
  const name = functionCall?.name || functionResponse?.name || '';
  const args = functionCall?.args || functionResponse?.response || {};

  const renderStatus = () => {
    if (status === 'in progress') {
      return <CircularProgress size={20} className="function-call-status" />;
    }
    if (status === 'done') {
      return <CheckCircle className="function-call-status done" />;
    }
    return null;
  };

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
        <div className="function-call-name">
          Using <strong>{name}</strong>
        </div>
        {renderStatus()}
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