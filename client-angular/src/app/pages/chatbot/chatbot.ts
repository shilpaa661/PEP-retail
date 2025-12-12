import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';

interface Message {
  text: string;
  isBot: boolean;
  timestamp: Date;
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chat-page">
      <div class="chat-container">
        <div class="chat-header">
          <h2>🤖 PEP Retail Assistant</h2>
          <p>Ask me anything about our products!</p>
        </div>

        <div class="chat-messages" #messagesContainer>
          <div *ngFor="let message of messages" 
               class="message" 
               [ngClass]="message.isBot ? 'bot' : 'user'">
            <div class="message-bubble">
              <p>{{ message.text }}</p>
              <span class="message-time">{{ formatTime(message.timestamp) }}</span>
            </div>
          </div>
          
          <div *ngIf="loading" class="message bot">
            <div class="message-bubble">
              <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        </div>

        <div class="chat-input">
          <input 
            type="text" 
            [(ngModel)]="userMessage" 
            (keyup.enter)="sendMessage()"
            placeholder="Type your message..."
            [disabled]="loading"
          >
          <button (click)="sendMessage()" [disabled]="loading || !userMessage.trim()">
            Send
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .chat-page {
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 1rem;
    }
    .chat-container {
      width: 100%;
      max-width: 500px;
      height: 700px;
      background: white;
      border-radius: 16px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .chat-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 1.5rem;
      text-align: center;
    }
    .chat-header h2 {
      margin: 0 0 0.25rem 0;
      font-size: 1.5rem;
    }
    .chat-header p {
      margin: 0;
      font-size: 0.9rem;
      opacity: 0.9;
    }
    .chat-messages {
      flex: 1;
      padding: 1.5rem;
      overflow-y: auto;
      background: #f5f5f5;
    }
    .message {
      margin-bottom: 1rem;
      display: flex;
      animation: fadeIn 0.3s;
    }
    .message.bot {
      justify-content: flex-start;
    }
    .message.user {
      justify-content: flex-end;
    }
    .message-bubble {
      max-width: 70%;
      padding: 0.75rem 1rem;
      border-radius: 12px;
      position: relative;
    }
    .message.bot .message-bubble {
      background: white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .message.user .message-bubble {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }
    .message-bubble p {
      margin: 0 0 0.5rem 0;
      line-height: 1.5;
    }
    .message-time {
      font-size: 0.75rem;
      opacity: 0.7;
    }
    .typing-indicator {
      display: flex;
      gap: 0.25rem;
      padding: 0.5rem 0;
    }
    .typing-indicator span {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #667eea;
      animation: typing 1.4s infinite;
    }
    .typing-indicator span:nth-child(2) {
      animation-delay: 0.2s;
    }
    .typing-indicator span:nth-child(3) {
      animation-delay: 0.4s;
    }
    .chat-input {
      display: flex;
      padding: 1rem;
      background: white;
      border-top: 1px solid #e0e0e0;
    }
    .chat-input input {
      flex: 1;
      padding: 0.75rem 1rem;
      border: 1px solid #e0e0e0;
      border-radius: 24px;
      font-size: 1rem;
      outline: none;
    }
    .chat-input input:focus {
      border-color: #667eea;
    }
    .chat-input button {
      margin-left: 0.5rem;
      padding: 0.75rem 1.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 24px;
      cursor: pointer;
      font-weight: 600;
      transition: transform 0.2s;
    }
    .chat-input button:hover:not(:disabled) {
      transform: scale(1.05);
    }
    .chat-input button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes typing {
      0%, 60%, 100% {
        transform: translateY(0);
      }
      30% {
        transform: translateY(-10px);
      }
    }

    @media (max-height: 800px) {
      .chat-container {
        height: 600px;
      }
    }

    @media (max-width: 600px) {
      .chat-page {
        padding: 0;
      }
      .chat-container {
        height: 100vh;
        max-width: 100%;
        border-radius: 0;
      }
    }
  `]
})
export class ChatbotComponent implements OnInit {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  
  messages: Message[] = [];
  userMessage = '';
  loading = false;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    // Welcome message
    this.messages.push({
      text: "Hello! 👋 I'm your PEP Retail assistant. How can I help you today?",
      isBot: true,
      timestamp: new Date()
    });
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  sendMessage(): void {
    const message = this.userMessage.trim();
    if (!message) return;

    // Add user message
    this.messages.push({
      text: message,
      isBot: false,
      timestamp: new Date()
    });

    this.userMessage = '';
    this.loading = true;

    // Send to API
    this.apiService.sendMessage(message).subscribe({
      next: (response) => {
        this.messages.push({
          text: response.response || 'I received your message!',
          isBot: true,
          timestamp: new Date()
        });
        this.loading = false;
      },
      error: (err) => {
        this.messages.push({
          text: 'Sorry, I encountered an error. Please try again.',
          isBot: true,
          timestamp: new Date()
        });
        this.loading = false;
        console.error('Chatbot error:', err);
      }
    });
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop = 
          this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch (err) {
      console.error('Scroll error:', err);
    }
  }
}
