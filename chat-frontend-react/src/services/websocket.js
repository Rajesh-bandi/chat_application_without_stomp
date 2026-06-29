class ChatSocket {
  socket = null;
  callbacks = {};

  connect({ onMessage, onOpen, onClose, onError }) {
    this.callbacks = { onMessage, onOpen, onClose, onError };

    this.socket = new WebSocket("ws://localhost:8080/chat");

    this.socket.onopen = () => {
      if (this.callbacks.onOpen) this.callbacks.onOpen();
    };

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (this.callbacks.onMessage) this.callbacks.onMessage(data);
      } catch (err) {
        console.error("Failed to parse message:", err);
      }
    };

    this.socket.onclose = () => {
      if (this.callbacks.onClose) this.callbacks.onClose();
    };

    this.socket.onerror = (error) => {
      console.error("WebSocket error:", error);
      if (this.callbacks.onError) this.callbacks.onError(error);
    };
  }

  send(payload) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(payload));
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }

  get isConnected() {
    return this.socket && this.socket.readyState === WebSocket.OPEN;
  }
}

export default new ChatSocket();