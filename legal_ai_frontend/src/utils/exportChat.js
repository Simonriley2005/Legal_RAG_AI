import jsPDF from 'jspdf';

export function exportChatAsText(messages) {
  const lines = messages.map(m =>
    `[${m.isUser ? 'USER' : 'LEGAL AI'}] ${new Date(m.timestamp).toLocaleString()}\n${m.content}\n`
  ).join('\n---\n\n');

  const blob = new Blob([lines], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `legal-ai-chat-${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportChatAsPDF(messages, title = 'Legal AI Research Session') {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(title, 20, 20);
  doc.setFontSize(10);

  let y = 35;
  for (const msg of messages) {
    const label = msg.isUser ? 'You' : 'Legal AI';
    const time = new Date(msg.timestamp).toLocaleString();
    doc.setFont(undefined, 'bold');
    doc.text(`${label} — ${time}`, 20, y);
    y += 6;
    doc.setFont(undefined, 'normal');
    const lines = doc.splitTextToSize(msg.content, 170);
    doc.text(lines, 20, y);
    y += lines.length * 5 + 8;
    if (y > 270) { doc.addPage(); y = 20; }
  }
  doc.save(`legal-ai-${Date.now()}.pdf`);
}