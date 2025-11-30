// src/components/Notification.js
import React, { useState } from 'react';
import { Message } from 'semantic-ui-react';

// style chung cho box để không bị tràn
const baseBoxStyle = {
  maxWidth: 600,             // giới hạn chiều rộng
  wordBreak: 'break-all',    // bẻ từ dài (hash, tx, JSON)
  whiteSpace: 'pre-wrap',    // giữ xuống dòng + bẻ line
  maxHeight: 180,            // giới hạn chiều cao
  overflowY: 'auto',         // nếu dài quá thì scroll
  fontSize: 12,
};

// Component nhỏ để rút gọn / mở rộng nội dung error
const TrimmableMessage = ({ message }) => {
  const [expanded, setExpanded] = useState(false);

  if (!message) return null;

  const short =
    message.length > 220 ? message.slice(0, 220) + '…' : message;

  return (
    <div>
      <div>{expanded ? message : short}</div>

      {message.length > 220 && (
        <div
          style={{
            marginTop: 4,
            fontSize: 11,
            opacity: 0.8,
            cursor: 'pointer',
            textDecoration: 'underline',
          }}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? 'Hide details' : 'Show full error'}
        </div>
      )}
    </div>
  );
};

const Notification = ({ message, handleDismiss }) => {
  if (!message) {
    return null;
  }

  // auto 3s ẩn như code cũ
  setTimeout(() => handleDismiss(null), 3000);

  return (
    <Message
      success
      icon="info"
      content={message}
      style={baseBoxStyle} // thêm style chống tràn
    />
  );
};

export const ErrorNotification = ({ message, handleDismiss }) => {
  if (!message) {
    return null;
  }

  const dismissCB = () => {
    handleDismiss(null);
  };

  return (
    <Message
      error
      onDismiss={dismissCB}
      icon="exclamation triangle"
      style={baseBoxStyle}   // 👈 chống tràn + scroll
    >
      <Message.Header>Error:</Message.Header>
      <TrimmableMessage message={message} />
    </Message>
  );
};

export default Notification;
